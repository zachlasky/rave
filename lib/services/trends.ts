import { createClient } from '@/lib/supabase/server';
import { normalizeReviewDate } from '../utils';

export type ReviewAnalysisRow = { dimensions: string; review_date: string };

const getCategoryFromDb = async (asin: string): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('amazon_products')
    .select(`product_categories (id)`)
    .eq('asin', asin)
    .single();
  if (error) {
    console.error('Error fetching dimensions: ', error);
    return null;
  }
  const pc = data?.product_categories as unknown as { id: string } | { id: string }[] | undefined;
  return Array.isArray(pc) ? pc[0]?.id : pc?.id ?? null;
};

const getReviewAnalysisFromDb = async (asin: string): Promise<ReviewAnalysisRow[]> => {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from('amazon_products')
    .select('id')
    .eq('asin', asin)
    .single();

  if (productError || !product?.id) {
    console.error('Error fetching product for review analysis:', productError);
    return [];
  }

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 12);
  cutoff.setDate(1);
  cutoff.setHours(0, 0, 0, 0);
  const cutoffIso = cutoff.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('amazon_review_analysis')
    .select('review_date, dimensions')
    .eq('amazon_product_id', product.id)
    .gte('review_date', cutoffIso);

  if (error) {
    console.error('Error fetching review analysis:', error);
    return [];
  }

  const rows = data ?? [];
  return rows.map((row) => ({
    review_date: row.review_date,
    dimensions:
      typeof row.dimensions === 'string' ? row.dimensions : JSON.stringify(row.dimensions ?? [])
  }));
};

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
];

export type TChartDataPoint = {
  name: string;
  score: number | null;
  totalReviews: number;
  positivePercent: number | null;
  topEvidence: string[];
};

const getDataForDimension = (
  dimensionData: TDimensionDataPoint[]
): TChartDataPoint[] => {
  const byMonth = new Map<
    string,
    { sum: number; count: number; positiveCount: number; evidenceCounts: Map<string, number> }
  >();

  dimensionData.forEach(({ name, score, evidence }) => {
    if (score == null) return;
    const date = new Date(name);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const existing = byMonth.get(key) ?? {
      sum: 0,
      count: 0,
      positiveCount: 0,
      evidenceCounts: new Map<string, number>()
    };
    existing.sum += score;
    existing.count += 1;
    if (score >= SCORE_THRESHOLD) existing.positiveCount += 1;
    // Collect evidence from non-positive reviews for "why is this score low" context
    if (score < SCORE_THRESHOLD) {
      evidence.filter(Boolean).forEach((e) => {
        existing.evidenceCounts.set(e, (existing.evidenceCounts.get(e) ?? 0) + 1);
      });
    }
    byMonth.set(key, existing);
  });

  // Fixed 12-month window: from 11 months ago through current month (12 points)
  const start = new Date();
  start.setMonth(start.getMonth() - 11);
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const result: TChartDataPoint[] = [];
  const cursor = new Date(start);
  for (let i = 0; i < 12; i++) {
    const year = cursor.getFullYear();
    const month = cursor.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const data = byMonth.get(key);
    const negativeCount = data ? data.count - data.positiveCount : 0;
    const topEvidence: string[] = data && negativeCount > 0
      ? [...data.evidenceCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([text]) => text)
      : [];
    result.push({
      name: `${MONTH_NAMES[month - 1]} ${year}`,
      score: data ? Math.round((data.sum / data.count) * 10) / 10 : null,
      totalReviews: data?.count ?? 0,
      positivePercent: data ? Math.round((data.positiveCount / data.count) * 100) : null,
      topEvidence
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return result;
};

type TDimensionWithId = { id: string; name: string; score: number | null; evidence: string[]; reasons: string[] };

type TDimensionDataPoint = {
  name: string;
  score: number | null;
  evidence: string[];
  reasons: string[];
};

const mapReviewAnalysisData = (
  reviewAnalysisData: { dimensions: string; review_date: string }[]
): { byDimension: Record<string, TDimensionDataPoint[]>; dimensionIds: Record<string, string> } => {
  const normalizedData = reviewAnalysisData.map((reviewAnalysis) => ({
    dimensions: JSON.parse(reviewAnalysis.dimensions) as TDimensionWithId[],
    review_date: normalizeReviewDate(reviewAnalysis.review_date)
  }));

  const allDimensionNames = [
    ...new Set(normalizedData.flatMap((ra) => ra.dimensions.map((d) => d.name)))
  ].sort();

  const dimensionIds: Record<string, string> = {};
  const byDimension: Record<string, TDimensionDataPoint[]> = {};
  allDimensionNames.forEach((name) => {
    byDimension[name] = [];
  });

  normalizedData.forEach((reviewAnalysis) => {
    reviewAnalysis.dimensions.forEach((d) => {
      if (d.id && !dimensionIds[d.name]) dimensionIds[d.name] = d.id;
    });
    const dimByName = Object.fromEntries(
      reviewAnalysis.dimensions.map((d) => [d.name, d])
    );
    allDimensionNames.forEach((dimensionName) => {
      const dim = dimByName[dimensionName];
      byDimension[dimensionName].push({
        name: reviewAnalysis.review_date,
        score: dim?.score ?? null,
        evidence: dim?.evidence ?? [],
        reasons: dim?.reasons ?? []
      });
    });
  });

  return { byDimension, dimensionIds };
};

export type TChartData = Record<
  string,
  { dimensionId: string; data: TChartDataPoint[] }
>;

const getChartDataFromReviewAnalysis = (
  reviewAnalysisData: { dimensions: string; review_date: string }[]
): TChartData => {
  const { byDimension, dimensionIds } = mapReviewAnalysisData(reviewAnalysisData);
  const chartData: TChartData = {};
  for (const [dimensionName, dimensionData] of Object.entries(byDimension)) {
    chartData[dimensionName] = {
      dimensionId: dimensionIds[dimensionName] ?? '',
      data: getDataForDimension(dimensionData)
    };
  }
  return chartData;
};

type TAnalysisDimension = {
  id: string;
  name: string;
  score: number | null;
  confidence: number;
  evidence: string[];
  reasons: string[];
};

const ANALYSIS_WINDOW_DAYS = 30;

const SCORE_THRESHOLD = 8;

/**
 * Fetches dimension name and evidence by dimension id. Aggregates evidence from
 * multiple analyses (last 30 days). When scoreFilter is provided, only includes
 * evidence from reviews where the dimension score matches the filter:
 *   'low'  → score < SCORE_THRESHOLD (for insights — negative sentiment)
 *   'high' → score >= SCORE_THRESHOLD (for campaigns — positive sentiment)
 */
const getDimensionById = async (
  asin: string,
  dimensionId: string,
  scoreFilter?: 'low' | 'high'
): Promise<{ id: string; name: string; evidence: string[] } | null> => {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from('amazon_products')
    .select('id')
    .eq('asin', asin.toUpperCase())
    .single();

  if (productError || !product?.id) return null;

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - ANALYSIS_WINDOW_DAYS);
  const cutoffIso = cutoff.toISOString().split('T')[0];

  const { data: rows, error } = await supabase
    .from('amazon_review_analysis')
    .select('dimensions')
    .eq('amazon_product_id', product.id)
    .gte('review_date', cutoffIso);

  if (error || !rows?.length) return null;

  let dimensionName = '';
  const evidenceSet = new Set<string>();

  for (const row of rows) {
    const dimensions = typeof row.dimensions === 'string'
      ? (JSON.parse(row.dimensions) as TAnalysisDimension[])
      : (row.dimensions as TAnalysisDimension[]);
    const dim = dimensions?.find((d) => d.id === dimensionId);
    if (!dim) continue;
    if (!dimensionName) dimensionName = dim.name ?? '';
    if (scoreFilter && dim.score != null) {
      if (scoreFilter === 'low' && dim.score >= SCORE_THRESHOLD) continue;
      if (scoreFilter === 'high' && dim.score < SCORE_THRESHOLD) continue;
    }
    const ev = Array.isArray(dim.evidence) ? dim.evidence.filter(Boolean) : [];
    ev.forEach((e) => evidenceSet.add(e));
  }

  if (!dimensionName) return null;

  return {
    id: dimensionId,
    name: dimensionName,
    evidence: [...evidenceSet].slice(0, 10)
  };
};

/** Resolves dimension name to product_categories_dimensions id for FK constraint. */
const getProductCategoryDimensionId = async (
  productCategoryId: string,
  dimensionName: string,
  analysisDimensionId?: string
): Promise<string | null> => {
  const supabase = await createClient();

  let { data, error } = await supabase
    .from('product_categories_dimensions')
    .select('id')
    .eq('product_category_id', productCategoryId)
    .eq('name', dimensionName)
    .limit(1)
    .maybeSingle();

  if (!error && data?.id) return data.id;

  ({ data, error } = await supabase
    .from('product_categories_dimensions')
    .select('id')
    .eq('product_category_id', productCategoryId)
    .ilike('name', dimensionName)
    .limit(1)
    .maybeSingle());

  if (!error && data?.id) return data.id;

  if (analysisDimensionId) {
    ({ data, error } = await supabase
      .from('product_categories_dimensions')
      .select('id')
      .eq('product_category_id', productCategoryId)
      .eq('dimension_id', analysisDimensionId)
      .limit(1)
      .maybeSingle());
    if (!error && data?.id) return data.id;
  }

  const { data: rows } = await supabase
    .from('product_categories_dimensions')
    .select('id, dimensions(name)')
    .eq('product_category_id', productCategoryId);

  const match = (rows ?? []).find((r) => {
    const d = r.dimensions as { name?: string } | { name?: string }[] | null;
    const name = Array.isArray(d) ? d[0]?.name : d?.name;
    return name?.toLowerCase() === dimensionName.toLowerCase();
  });
  return match?.id ?? null;
};

export {
  getCategoryFromDb,
  getChartDataFromReviewAnalysis,
  getDimensionById,
  getProductCategoryDimensionId,
  getReviewAnalysisFromDb,
  mapReviewAnalysisData
};
