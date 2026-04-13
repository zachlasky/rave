import OpenAI from 'openai';

import { createClient } from '@/lib/supabase/server';

export type TProductInsight = {
  id: string;
  evidence: string[];
  dimension_id: string;
  dimension_name: string;
  generated_insight: string;
  generated_action?: string;
  saved_by: string | null;
  archived_by: string | null;
  created_at: string | null;
};

/** Generated insight shape (before insert; no created_by) */
export type TGeneratedInsight = {
  evidence: string[];
  dimension_id: string;
  insight: { text: string; dimension_name?: string; action: string };
};

/** DB row shape: evidence (jsonb), dimension_id (uuid), insight (jsonb), created_by (uuid) */
export type TInsightRow = TGeneratedInsight & {
  created_by: string;
};

export type TProductInsightsRow = {
  id: string;
  amazon_product_id: string;
  insights: TProductInsight[];
  created_at: string;
};

const parseJsonArray = <T>(value: unknown): T[] => {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

type TInsightDbRow = TInsightRow & {
  id?: string;
  action?: string | null;
  saved_by?: string | null;
  archived_by?: string | null;
  created_at?: string | null;
};

const mapInsightRowToProductInsight = (row: TInsightDbRow): TProductInsight => ({
  id: row.id ?? '',
  dimension_id: row.dimension_id,
  dimension_name: row.insight?.dimension_name ?? '',
  generated_insight: row.insight?.text ?? '',
  generated_action: row.action ?? row.insight?.action,
  evidence: Array.isArray(row.evidence) ? row.evidence : [],
  saved_by: row.saved_by ?? null,
  archived_by: row.archived_by ?? null,
  created_at: row.created_at ?? null
});

type TInsightsFilter = 'default' | 'favorites' | 'archived';

const fetchInsightsWithFilter = async (
  asin: string,
  filter: TInsightsFilter
): Promise<TProductInsightsRow | null> => {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from('amazon_products')
    .select('id')
    .eq('asin', asin)
    .single();

  if (productError || !product?.id) {
    console.error('Error fetching product for insights:', productError);
    return null;
  }

  let query = supabase
    .from('product_insights')
    .select(
      'id, amazon_product_id, evidence, dimension_id, insight, action, created_by, saved_by, archived_by, created_at'
    )
    .eq('amazon_product_id', product.id);

  if (filter === 'archived') {
    query = query.not('archived_by', 'is', null);
  } else {
    query = query.is('archived_by', null);
    if (filter === 'favorites') {
      query = query.not('saved_by', 'is', null);
    }
  }

  const { data: rows, error } = await query;

  if (error) {
    console.error('Error fetching product insights:', error);
    return null;
  }

  const insights: TProductInsight[] = [];

  for (const row of rows ?? []) {
    if (row.insight != null && row.dimension_id != null && row.created_by != null) {
      insights.push(
        mapInsightRowToProductInsight({
          id: row.id,
          evidence: Array.isArray(row.evidence) ? row.evidence : [],
          dimension_id: row.dimension_id,
          insight:
            typeof row.insight === 'object' ? row.insight : { text: String(row.insight ?? '') },
          action: row.action ?? null,
          created_by: row.created_by,
          saved_by: row.saved_by ?? null,
          archived_by: row.archived_by ?? null,
          created_at: row.created_at ?? null
        } as TInsightDbRow)
      );
    }

    if (row.insight != null) {
      type RawItem = (TInsightRow | TProductInsight) & {
        id?: string;
        saved_by?: string | null;
        archived_by?: string | null;
        created_at?: string | null;
      };
      const rawInsights = parseJsonArray<RawItem>(row.insight);
      for (const item of rawInsights) {
        if ('created_by' in item && item.created_by != null) {
          const id = item.id ?? row.id;
          const savedBy = item.saved_by ?? null;
          const archivedBy = item.archived_by ?? null;
          const createdAt = item.created_at ?? row.created_at ?? null;
          const mapped =
            'insight' in item && 'dimension_id' in item
              ? mapInsightRowToProductInsight({
                  ...item,
                  id,
                  saved_by: savedBy,
                  archived_by: archivedBy,
                  created_at: createdAt
                } as TInsightDbRow)
              : {
                  ...(item as TProductInsight),
                  id: id ?? '',
                  saved_by: savedBy,
                  archived_by: archivedBy,
                  created_at: createdAt
                };
          insights.push(mapped);
        }
      }
    }
  }

  insights.sort((a, b) => {
    const aAt = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bAt = b.created_at ? new Date(b.created_at).getTime() : 0;
    return bAt - aAt;
  });

  const firstRow = rows?.[0];
  return {
    id: firstRow?.id ?? '',
    amazon_product_id: product.id,
    insights,
    created_at: firstRow?.created_at ?? ''
  };
};

const getInsightsFromDb = (asin: string) => fetchInsightsWithFilter(asin, 'default');
const getFavoriteInsightsFromDb = (asin: string) => fetchInsightsWithFilter(asin, 'favorites');
const getArchivedInsightsFromDb = (asin: string) => fetchInsightsWithFilter(asin, 'archived');

export { getInsightsFromDb, getFavoriteInsightsFromDb, getArchivedInsightsFromDb };

const REGENERATE_INTERVAL_DAYS = 7;

/** Returns the most recent created_at for an insight on this dimension, or null if none. */
const getInsightLastCreatedAt = async (
  amazonProductId: string,
  dimensionId: string
): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('product_insights')
    .select('created_at')
    .eq('amazon_product_id', amazonProductId)
    .eq('dimension_id', dimensionId)
    .not('created_at', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error || !data?.length) return null;
  return data[0]?.created_at ?? null;
};

/** Returns true if a new insight can be generated (no existing insight or last created > 7 days ago). */
export async function canGenerateInsight(
  amazonProductId: string,
  dimensionId: string
): Promise<{ allowed: boolean; lastCreatedAt: string | null }> {
  const lastCreated = await getInsightLastCreatedAt(amazonProductId, dimensionId);
  if (!lastCreated) return { allowed: true, lastCreatedAt: null };

  const cutoff = Date.now() - REGENERATE_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
  const createdAtMs = new Date(lastCreated).getTime();
  return {
    allowed: createdAtMs < cutoff,
    lastCreatedAt: lastCreated
  };
}

export const INSIGHT_REGENERATE_DAYS = REGENERATE_INTERVAL_DAYS;

/** Returns cooldown info per dimension name for the product. Used by trends UI. */
export async function getDimensionCooldowns(
  asin: string
): Promise<Record<string, { canGenerate: boolean; lastCreatedAt: string | null }>> {
  const insightsData = await getInsightsFromDb(asin);
  if (!insightsData?.amazon_product_id) return {};

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from('product_insights')
    .select('dimension_id, insight, created_at')
    .eq('amazon_product_id', insightsData.amazon_product_id)
    .not('insight', 'is', null)
    .not('dimension_id', 'is', null)
    .not('created_at', 'is', null);

  const cutoff = Date.now() - REGENERATE_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
  const result: Record<string, { canGenerate: boolean; lastCreatedAt: string | null }> = {};

  for (const row of rows ?? []) {
    const insight = typeof row.insight === 'object' ? row.insight : null;
    const dimensionName = (insight as { dimension_name?: string })?.dimension_name;
    if (!dimensionName) continue;

    const createdAt = row.created_at as string;
    const createdAtMs = new Date(createdAt).getTime();
    const canGenerate = createdAtMs < cutoff;

    if (
      !(dimensionName in result) ||
      new Date(createdAt) > new Date(result[dimensionName].lastCreatedAt ?? '')
    ) {
      result[dimensionName] = { canGenerate, lastCreatedAt: createdAt };
    }
  }

  return result;
}

// --- OpenAI generation ---

type TAggregatedDimension = {
  id: string;
  name: string;
  avgScore: number;
  totalConfidence: number;
  evidence: string[];
};

type TProductInsightRaw = {
  dimension_id: string;
  dimension_name: string;
  evidence: string[];
  generated_insight: string;
  generated_action?: string;
};

function parseJsonFromResponse<T>(outputText: string): T {
  let text = outputText.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  return JSON.parse(text) as T;
}

/** Generates one product insight from a dimension + evidence. Returns shape: evidence (jsonb), dimension_id (uuid), insight (jsonb). */
export async function generateInsights(
  productContext: string,
  dimension: TAggregatedDimension
): Promise<TGeneratedInsight[]> {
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
      You are a product insights analyst. Generate actionable insights for a seller dashboard. Each insight should highlight an area where customers are less satisfied (score < 8) and suggest improvement.

      CONTEXT
      Product: ${productContext}
      Negative dimension (score < 8) with customer evidence:
      ${input}

      TASK
      Generate ONE actionable product insight with two separate parts. Use Markdown in both strings (no HTML tags):
      1. generated_insight: 1-2 bullets describing the problem (what customers dislike; reference evidence). Start each line with "- ". Put a blank line between bullets for spacing. Wrap short, vivid **customer** phrases—e.g. **oily feel**, **sticky residue**—in **double asterisks** so they stand out when skimming.
      2. generated_action: 1-2 bullets with concrete **seller** recommendations (where to change something, what to test). Same list formatting: "- " bullets and blank lines between bullets. Use **bold** only for **actions and levers**—channels (e.g. **PDP**, **packaging**), test types (**A/B test**, **pilot**), assets (**hero image**, **email flow**). Do **not** repeat bold on the same problem wording already emphasized in generated_insight (avoid echoing customer complaint phrases like **oily** or **scent** in the action column).

      OUTPUT FORMAT (STRICT)
      Return ONLY valid JSON array with exactly 1 object. Escape newlines in JSON strings as \\n between bullets.
      Example shape:
      [{ "dimension_id": "${dimension.id}", "dimension_name": "${dimension.name}", "evidence": ["\\"Too oily after application.\\"", "\\"The scent lingers all day.\\""], "generated_insight": "- Reviews cite an **oily feel** after dry-down.\\n\\n- **Scent** is called out as overwhelming.", "generated_action": "- Run an **A/B test** on **PDP** hero and **above-the-fold** claims.\\n\\n- Add **sample sachets** to subscription; track **repeat purchase** at 30 days." }]
      Use the exact dimension_id and dimension_name from the input. For evidence: include 1-3 items in the evidence array—one bullet of support per array entry. Each string must be a short customer quote or excerpt wrapped in double quotation marks (the quote characters are part of the string, e.g. "\\"Feels greasy by noon\\"").
    `
  });

  const parsed = parseJsonFromResponse<TProductInsightRaw[]>(response.output_text);
  const p = parsed[0];
  if (!p) return [];

  return [
    {
      evidence: p.evidence?.length ? p.evidence : dimension.evidence?.slice(0, 3) ?? [],
      dimension_id: dimension.id ?? p.dimension_id,
      insight: {
        text: p.generated_insight ?? '',
        dimension_name: dimension.name ?? p.dimension_name,
        action: p.generated_action ?? ''
      }
    }
  ];
}

/** Inserts an insight row. Requires amazonProductId, created_by (uuid) for the user who generated it. */
export async function insertInsightToDb(
  amazonProductId: string,
  insight: TGeneratedInsight,
  createdBy: string
): Promise<void> {
  const supabase = await createClient();

  const { action, ...insightWithoutAction } = insight.insight ?? {};
  const row = {
    ...insight,
    insight: { ...insightWithoutAction },
    action: action ?? null,
    amazon_product_id: amazonProductId,
    created_by: createdBy
  };

  const { error } = await supabase.from('product_insights').insert(row);

  if (error) throw error;
}
