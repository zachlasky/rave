import { createClient } from '@/lib/supabase/server';

export type TProductInsight = {
  evidence: string[];
  dimension_id: string;
  dimension_name: string;
  generated_insight: string;
};

export type TProductCampaign = {
  evidence: string[];
  dimension_id: string;
  dimension_name: string;
  generated_ad: string;
};

export type TProductInsightsRow = {
  id: string;
  amazon_product_id: string;
  campaigns: TProductCampaign[];
  insights: TProductInsight[];
  updated_at: string;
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

const getInsightsFromDb = async (asin: string): Promise<TProductInsightsRow | null> => {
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

  const { data, error } = await supabase
    .from('product_insights')
    .select('id, amazon_product_id, campaigns, insights, updated_at')
    .eq('amazon_product_id', product.id)
    .single();

  if (error || !data) {
    if (error) console.error('Error fetching product insights:', error);
    return null;
  }

  return {
    id: data.id,
    amazon_product_id: data.amazon_product_id,
    campaigns: parseJsonArray<TProductCampaign>(data.campaigns),
    insights: parseJsonArray<TProductInsight>(data.insights),
    updated_at: data.updated_at ?? ''
  };
};

export { getInsightsFromDb };
