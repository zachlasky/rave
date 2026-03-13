/**
 * Generate product insights worker.
 *
 * Designed for weekly Railway cron: each run processes a batch of products,
 * aggregates dimension scores from amazon_review_analysis, and generates
 * 3 marketing campaigns (from top positive dimensions, score >= 7) and
 * 3 insights (from top negative dimensions, score < 7).
 *
 * Output is written to product_insights. Run weekly so sellers get
 * fresh campaign ideas and improvement insights.
 */

import OpenAI from 'openai';

import '../lib/review-worker-config.js';
import { createWorkerSupabaseClient } from '../lib/supabase.js';
import { processWithConcurrency, retry } from '../lib/worker-utils.js';

// --- Types ---

type TAnalysisDimension = {
  id: string;
  name: string;
  score: number | null;
  confidence: number;
  evidence: string[];
  reasons: string[];
};

type TReviewAnalysisRow = {
  amazon_product_id: string;
  dimensions: TAnalysisDimension[];
  key_positives: string[];
  key_negatives: string[];
};

type TAggregatedDimension = {
  id: string;
  name: string;
  avgScore: number;
  totalConfidence: number;
  evidence: string[];
};

type TMarketingCampaign = {
  dimension_id: string;
  dimension_name: string;
  evidence: string[];
  generated_ad: string;
};

type TProductInsight = {
  dimension_id: string;
  dimension_name: string;
  evidence: string[];
  generated_insight: string;
};

/** DB row shape: evidence (jsonb), dimension_id (uuid), insight (jsonb), created_by (uuid) */
type TInsightRow = {
  evidence: string[];
  dimension_id: string;
  insight: { text: string; dimension_name?: string };
  created_by: string;
};

type TProductInsightRow = {
  amazon_product_id: string;
  campaigns: TMarketingCampaign[];
  insights: TInsightRow[];
  created_at: string;
};

// --- Config ---

const CONCURRENCY = 5;
const BATCH_SIZE = process.env.PRODUCT_INSIGHTS_BATCH_SIZE
  ? parseInt(process.env.PRODUCT_INSIGHTS_BATCH_SIZE, 10) || 10
  : 10;

const POSITIVE_THRESHOLD = 7;
const TOP_N = 3;
const REGENERATE_INTERVAL_DAYS = 7;

// --- DB: batch selection ---

/** Returns product ids that have analyses, ordered by stalest first. Skips products updated in the last 7 days. */
const getProductsWithAnalyses = async (limit: number): Promise<{ id: string; asin: string }[]> => {
  const supabase = createWorkerSupabaseClient();
  const { data: analysisData, error } = await supabase
    .from('amazon_review_analysis')
    .select('amazon_product_id')
    .not('amazon_product_id', 'is', null);
  if (error) {
    console.error('Error fetching product ids from analyses:', error);
    return [];
  }
  const uniqueIds = [
    ...new Set((analysisData ?? []).map((r: { amazon_product_id: string }) => r.amazon_product_id))
  ];
  if (uniqueIds.length === 0) return [];

  const { data: existingInsights } = await supabase
    .from('product_insights')
    .select('amazon_product_id, created_at')
    .in('amazon_product_id', uniqueIds);

  const createdByProduct = new Map<string, string>();
  for (const row of existingInsights ?? []) {
    createdByProduct.set(row.amazon_product_id, row.created_at);
  }

  const cutoff = Date.now() - REGENERATE_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
  const eligibleIds = uniqueIds.filter((id) => {
    const createdAt = createdByProduct.get(id);
    if (!createdAt) return true; // never processed
    return new Date(createdAt).getTime() < cutoff;
  });

  const sortedIds = [...eligibleIds].sort((a, b) => {
    const aCreated = createdByProduct.get(a);
    const bCreated = createdByProduct.get(b);
    if (!aCreated && !bCreated) return 0;
    if (!aCreated) return -1;
    if (!bCreated) return 1;
    return new Date(aCreated).getTime() - new Date(bCreated).getTime();
  });
  const idsToProcess = sortedIds.slice(0, limit);

  if (idsToProcess.length === 0) return [];

  const { data: products, error: productsError } = await supabase
    .from('amazon_products')
    .select('id, asin')
    .in('id', idsToProcess);
  if (productsError) {
    console.error('Error fetching products:', productsError);
    return [];
  }
  return products ?? [];
};

const DAYS_WINDOW = 7;
const FALLBACK_WINDOWS = [14, 30]; // Expand to 14d, then 30d if 7d returns empty
const MIN_ANALYSES = 5; // Require at least N analyses before using a window (avoids single-review noise)

/** Fetches review analyses for a product. Uses 7d if >= MIN_ANALYSES, else 14d, else 30d. Returns best available. */
const getAnalysesForProduct = async (amazonProductId: string): Promise<TReviewAnalysisRow[]> => {
  const supabase = createWorkerSupabaseClient();
  const windows = [DAYS_WINDOW, ...FALLBACK_WINDOWS];
  let lastRows: TReviewAnalysisRow[] = [];

  for (const days of windows) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('amazon_review_analysis')
      .select('amazon_product_id, dimensions, key_positives, key_negatives')
      .eq('amazon_product_id', amazonProductId)
      .gte('created_at', since);
    if (error) {
      console.error(`Error fetching analyses for product ${amazonProductId}:`, error);
      return [];
    }
    const rows = (data ?? []) as TReviewAnalysisRow[];
    lastRows = rows;
    if (rows.length >= MIN_ANALYSES) return rows;
  }
  return lastRows;
};

// --- Aggregation ---

/** Aggregates dimension scores across analyses. Uses confidence-weighted average. */
function aggregateDimensions(analyses: TReviewAnalysisRow[]): {
  positive: TAggregatedDimension[];
  negative: TAggregatedDimension[];
} {
  const byDim = new Map<
    string,
    { name: string; scoreSum: number; confidenceSum: number; count: number; evidence: string[] }
  >();

  for (const a of analyses) {
    if (!a.dimensions || !Array.isArray(a.dimensions)) continue;
    for (const d of a.dimensions) {
      if (d.score == null) continue;
      const key = d.id;
      const existing = byDim.get(key);
      const conf = Math.max(0, Math.min(1, d.confidence ?? 0));
      const evidence = Array.isArray(d.evidence) ? d.evidence.filter(Boolean) : [];

      if (existing) {
        existing.scoreSum += d.score * conf;
        existing.confidenceSum += conf;
        existing.count += 1;
        existing.evidence.push(...evidence);
      } else {
        byDim.set(key, {
          name: d.name ?? '',
          scoreSum: d.score * conf,
          confidenceSum: conf,
          count: 1,
          evidence: [...evidence]
        });
      }
    }
  }

  const positive: TAggregatedDimension[] = [];
  const negative: TAggregatedDimension[] = [];

  for (const [id, v] of byDim) {
    const avgScore = v.confidenceSum > 0 ? v.scoreSum / v.confidenceSum : 0;
    const dedupedEvidence = [...new Set(v.evidence)].slice(0, 10);
    const item: TAggregatedDimension = {
      id,
      name: v.name,
      avgScore,
      totalConfidence: v.confidenceSum,
      evidence: dedupedEvidence
    };
    if (avgScore >= POSITIVE_THRESHOLD) positive.push(item);
    else negative.push(item);
  }

  positive.sort((a, b) => b.avgScore - a.avgScore);
  negative.sort((a, b) => a.avgScore - b.avgScore);

  return { positive, negative };
}

// --- OpenAI generation ---

/** Strips markdown code blocks (```json ... ```) from model output before parsing. */
function parseJsonFromResponse<T>(outputText: string): T {
  let text = outputText.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  return JSON.parse(text) as T;
}

/** Generates 3 marketing campaigns from positive dimensions + evidence. */
async function generateCampaigns(
  productContext: string,
  dimensions: TAggregatedDimension[]
): Promise<TMarketingCampaign[]> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const top = dimensions.slice(0, TOP_N);
  if (top.length === 0) return [];

  const input = JSON.stringify(
    top.map((d) => ({
      dimension: d.name,
      evidence: d.evidence
    })),
    null,
    2
  );

  const response = await client.responses.create({
    model: 'gpt-5-nano',
    input: `
      ROLE
      You are a marketing copywriter. Generate ad ideas for a seller dashboard. Each ad should highlight a customer strength (dimension) and use real customer evidence as inspiration.

      CONTEXT
      Product: ${productContext}
      Top positive dimensions (score >= 7) with customer evidence:
      ${input}

      TASK
      For each of the ${top.length} dimensions above, generate ONE short marketing campaign idea.
      Each campaign should:
      - Be 1-2 sentences (headline + supporting copy)
      - Be inspired by the evidence quotes (you may paraphrase or quote)
      - Be suitable for the seller to use in ads

      OUTPUT FORMAT (STRICT)
      Return ONLY valid JSON array with exactly ${top.length} objects:
      [
        { "dimension_id": "${top[0].id}", "dimension_name": "${top[0].name}", "evidence": ["quote1", "quote2"], "generated_ad": "Headline. Supporting copy." },
        ...
      ]
      Use the exact dimension_id and dimension_name from the input. Include 1-3 evidence quotes per item.
    `
  });

  const parsed = parseJsonFromResponse<TMarketingCampaign[]>(response.output_text);
  return parsed.slice(0, TOP_N).map((p, i) => ({
    ...p,
    dimension_id: top[i]?.id ?? p.dimension_id,
    dimension_name: top[i]?.name ?? p.dimension_name,
    evidence: top[i]?.evidence?.slice(0, 3) ?? p.evidence ?? []
  }));
}

/** Generates one product insight from a dimension + evidence. Returns shape: evidence (jsonb), dimension_id (uuid), insight (jsonb). */
async function generateInsights(
  productContext: string,
  dimension: TAggregatedDimension
): Promise<Omit<TInsightRow, 'created_by'>[]> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const input = JSON.stringify(
    { dimension: dimension.name, evidence: dimension.evidence },
    null,
    2
  );

  const response = await client.responses.create({
    model: 'gpt-5-nano',
    input: `
      ROLE
      You are a product insights analyst. Generate actionable insights for a seller dashboard. Each insight should highlight an area where customers are less satisfied (score < 7) and suggest improvement.

      CONTEXT
      Product: ${productContext}
      Negative dimension (score < 7) with customer evidence:
      ${input}

      TASK
      Generate ONE actionable product insight.
      The insight should:
      - Be 1-2 sentences
      - Reference the customer evidence
      - Suggest a concrete improvement or area to investigate

      OUTPUT FORMAT (STRICT)
      Return ONLY valid JSON array with exactly 1 object:
      [
        { "dimension_id": "${dimension.id}", "dimension_name": "${dimension.name}", "evidence": ["quote1"], "generated_insight": "Actionable insight text." }
      ]
      Use the exact dimension_id and dimension_name from the input. Include 1-3 evidence quotes.
    `
  });

  const parsed = parseJsonFromResponse<TProductInsight[]>(response.output_text);
  const p = parsed[0];
  if (!p) return [];

  return [
    {
      evidence: dimension.evidence?.slice(0, 3) ?? p.evidence ?? [],
      dimension_id: dimension.id ?? p.dimension_id,
      insight: {
        text: p.generated_insight ?? '',
        dimension_name: dimension.name ?? p.dimension_name
      }
    }
  ];
}

// --- Persist ---

/** Upserts product insights. */
const upsertProductInsights = async (rows: TProductInsightRow[]): Promise<void> => {
  if (!rows.length) return;
  const supabase = createWorkerSupabaseClient();
  const { error } = await supabase.from('product_insights').upsert(rows, {
    onConflict: 'amazon_product_id'
  });
  if (error) console.error('Error upserting product_insights:', error);
};

// --- Entry ---

async function run() {
  const products = await getProductsWithAnalyses(BATCH_SIZE);

  if (!products.length) {
    console.log('No products with analyses to process.');
    return;
  }

  type Result = TProductInsightRow | null;
  const results = await processWithConcurrency(
    products,
    CONCURRENCY,
    async (product): Promise<Result> => {
      try {
        const analyses = await getAnalysesForProduct(product.id);
        if (!analyses.length) return null;

        const { positive, negative } = aggregateDimensions(analyses);
        const productContext = `ASIN ${product.asin}`;

        const [campaigns, rawInsights] = await Promise.all([
          positive.length > 0 ? retry(() => generateCampaigns(productContext, positive)) : [],
          negative.length > 0 ? retry(() => generateInsights(productContext, negative[0])) : []
        ]);

        const insights: TInsightRow[] = rawInsights.map((i: Omit<TInsightRow, 'created_by'>) => ({
          ...i,
          created_by: process.env.INSIGHTS_CREATED_BY ?? '00000000-0000-0000-0000-000000000000'
        }));

        return {
          amazon_product_id: product.id,
          campaigns,
          insights,
          created_at: new Date().toISOString()
        };
      } catch (err) {
        console.error(`Failed to generate insights for product ${product.id}:`, err);
        return null;
      }
    }
  );

  const successful = results.filter((r): r is TProductInsightRow => r !== null);
  await upsertProductInsights(successful);

  const processed = successful.length;
  const failed = results.length - processed;
  console.log(
    `Batch complete: processed ${processed}, failed ${failed}, upserted ${successful.length} product insights.`
  );
}

run()
  .then(() => {
    console.log('Worker completed successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
