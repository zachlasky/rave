import OpenAI from 'openai';

import { createClient } from '@/lib/supabase/server';

export type TProductCampaign = {
  id: string;
  evidence: string[];
  dimension_id: string;
  dimension_name: string;
  generated_campaign: string;
  saved_by: string | null;
  archived_by: string | null;
  created_at: string | null;
};

export type TGeneratedCampaign = {
  evidence: string[];
  dimension_id: string;
  campaign: { text: string; dimension_name?: string };
};

type TCampaignsFilter = 'default' | 'favorites' | 'archived';

const fetchCampaignsWithFilter = async (
  asin: string,
  filter: TCampaignsFilter
): Promise<{ campaigns: TProductCampaign[] } | null> => {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from('amazon_products')
    .select('id')
    .eq('asin', asin)
    .single();

  if (productError || !product?.id) return null;

  let query = supabase
    .from('product_campaigns')
    .select(
      'id, amazon_product_id, evidence, dimension_id, campaign, created_by, saved_by, archived_by, created_at'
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
    console.error('Error fetching campaigns:', error);
    return null;
  }

  const campaigns: TProductCampaign[] = (rows ?? [])
    .filter((r) => r.campaign != null && r.dimension_id != null && r.created_by != null)
    .map((r) => ({
      id: r.id,
      dimension_id: r.dimension_id,
      dimension_name: (r.campaign as { dimension_name?: string })?.dimension_name ?? '',
      generated_campaign: (r.campaign as { text?: string })?.text ?? '',
      evidence: Array.isArray(r.evidence) ? r.evidence : [],
      saved_by: r.saved_by ?? null,
      archived_by: r.archived_by ?? null,
      created_at: r.created_at ?? null
    }));

  campaigns.sort((a, b) => {
    const aAt = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bAt = b.created_at ? new Date(b.created_at).getTime() : 0;
    return bAt - aAt;
  });

  return { campaigns };
};

export const getCampaignsFromDb = (asin: string) => fetchCampaignsWithFilter(asin, 'default');
export const getFavoriteCampaignsFromDb = (asin: string) =>
  fetchCampaignsWithFilter(asin, 'favorites');
export const getArchivedCampaignsFromDb = (asin: string) =>
  fetchCampaignsWithFilter(asin, 'archived');

const REGENERATE_INTERVAL_DAYS = 7;

const getCampaignLastCreatedAt = async (
  amazonProductId: string,
  dimensionId: string
): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('product_campaigns')
    .select('created_at')
    .eq('amazon_product_id', amazonProductId)
    .eq('dimension_id', dimensionId)
    .not('created_at', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error || !data?.length) return null;
  return data[0]?.created_at ?? null;
};

export async function canGenerateCampaign(
  amazonProductId: string,
  dimensionId: string
): Promise<{ allowed: boolean; lastCreatedAt: string | null }> {
  const lastCreated = await getCampaignLastCreatedAt(amazonProductId, dimensionId);
  if (!lastCreated) return { allowed: true, lastCreatedAt: null };

  const cutoff = Date.now() - REGENERATE_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
  const createdAtMs = new Date(lastCreated).getTime();
  return {
    allowed: createdAtMs < cutoff,
    lastCreatedAt: lastCreated
  };
}

export async function getCampaignDimensionCooldowns(
  asin: string
): Promise<Record<string, { canGenerate: boolean; lastCreatedAt: string | null }>> {
  const supabase = await createClient();
  const product = await supabase.from('amazon_products').select('id').eq('asin', asin).single();

  if (!product.data?.id) return {};

  const { data: rows } = await supabase
    .from('product_campaigns')
    .select('dimension_id, campaign, created_at')
    .eq('amazon_product_id', product.data.id)
    .not('campaign', 'is', null)
    .not('dimension_id', 'is', null)
    .not('created_at', 'is', null);

  const cutoff = Date.now() - REGENERATE_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
  const result: Record<string, { canGenerate: boolean; lastCreatedAt: string | null }> = {};

  for (const row of rows ?? []) {
    const campaign = typeof row.campaign === 'object' ? row.campaign : null;
    const dimensionName = (campaign as { dimension_name?: string })?.dimension_name;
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

function parseJsonFromResponse<T>(outputText: string): T {
  let text = outputText.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  return JSON.parse(text) as T;
}

export async function generateCampaign(
  productContext: string,
  dimension: { id: string; name: string; evidence: string[] }
): Promise<TGeneratedCampaign | null> {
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
      You are a marketing copywriter specializing in UGC (user-generated content) style ads for consumer products. Generate a short-form video campaign script targeting customers who would buy and use this product.

      CONTEXT
      Product: ${productContext}
      Positive dimension (customer strength) with real customer evidence:
      ${input}

      TASK
      Generate ONE UGC-style campaign aimed at potential customers of this product. The ad should feel like a real person sharing their genuine experience with the product. Use ONLY evidence that is positive (praise)—ignore negative evidence entirely. Do not invert complaints into praise, add attributes not stated in positive evidence, or contradict any quote.
      The output should include:
      - A catchy title (can use emoji)
      - Hook: A POV or attention-grabbing opening line in quotes, from the perspective of someone using the product
      - Script: 4-6 scenes with timing, e.g. "Scene 1 (3s): Description". Scenes should show someone using or benefiting from the product
      - Music: Genre or mood suggestion
      - CTA: Call-to-action for purchasing the product (e.g. link in bio, shop now)

      OUTPUT FORMAT (STRICT)
      Return ONLY valid JSON with exactly 1 object:
      { "dimension_id": "${dimension.id}", "dimension_name": "${dimension.name}", "evidence": ["quote1"], "generated_campaign": "Full campaign text with Hook:, Script:, Music:, CTA: sections" }
      Use the exact dimension_id and dimension_name from the input. The generated_campaign should be a single string with newlines, formatted like:
      "Title
      Hook:
      \"POV: ...\"
      Script:
      Scene 1 (3s): ...
      Scene 2 (2s): ...
      Music: ...
      CTA: '...'"
    `
  });

  const parsed = parseJsonFromResponse<{
    dimension_id: string;
    dimension_name: string;
    evidence: string[];
    generated_campaign: string;
  }>(response.output_text);

  if (!parsed?.generated_campaign) return null;

  return {
    evidence: parsed.evidence?.length ? parsed.evidence : dimension.evidence?.slice(0, 3) ?? [],
    dimension_id: dimension.id ?? parsed.dimension_id,
    campaign: {
      text: parsed.generated_campaign,
      dimension_name: dimension.name ?? parsed.dimension_name
    }
  };
}

export async function insertCampaignToDb(
  amazonProductId: string,
  campaign: TGeneratedCampaign,
  createdBy: string
): Promise<void> {
  const supabase = await createClient();
  const row = {
    amazon_product_id: amazonProductId,
    dimension_id: campaign.dimension_id,
    evidence: campaign.evidence,
    campaign: campaign.campaign,
    created_by: createdBy
  };

  const { error } = await supabase.from('product_campaigns').insert(row);
  if (error) throw error;
}
