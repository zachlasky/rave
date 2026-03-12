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

const getDataForDimension = (
  dimensionData: { name: string; score: number | null }[]
): { name: string; score: number | null }[] => {
  const byMonth = new Map<string, { sum: number; count: number }>();

  dimensionData.forEach(({ name, score }) => {
    if (score == null) return;
    const date = new Date(name);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const existing = byMonth.get(key);
    if (existing) {
      existing.sum += score;
      existing.count += 1;
    } else {
      byMonth.set(key, { sum: score, count: 1 });
    }
  });

  // Fixed 12-month window: from 11 months ago through current month (12 points)
  const start = new Date();
  start.setMonth(start.getMonth() - 11);
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const result: { name: string; score: number | null }[] = [];
  const cursor = new Date(start);
  for (let i = 0; i < 12; i++) {
    const year = cursor.getFullYear();
    const month = cursor.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const data = byMonth.get(key);
    result.push({
      name: `${MONTH_NAMES[month - 1]} ${year}`,
      score: data ? Math.round((data.sum / data.count) * 10) / 10 : null
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return result;
};

const mapReviewAnalysisData = (
  reviewAnalysisData: { dimensions: string; review_date: string }[]
): Record<string, { name: string; score: number | null }[]> => {
  const normalizedData = reviewAnalysisData.map((reviewAnalysis) => ({
    dimensions: JSON.parse(reviewAnalysis.dimensions) as { name: string; score: number }[],
    review_date: normalizeReviewDate(reviewAnalysis.review_date)
  }));

  const allDimensionNames = [
    ...new Set(normalizedData.flatMap((ra) => ra.dimensions.map((d) => d.name)))
  ].sort();

  const byDimension: Record<string, { name: string; score: number | null }[]> = {};
  allDimensionNames.forEach((name) => {
    byDimension[name] = [];
  });

  normalizedData.forEach((reviewAnalysis) => {
    const scoreByDimension = Object.fromEntries(
      reviewAnalysis.dimensions.map((d) => [d.name, d.score ?? null])
    );
    allDimensionNames.forEach((dimensionName) => {
      byDimension[dimensionName].push({
        name: reviewAnalysis.review_date,
        score: scoreByDimension[dimensionName] ?? null
      });
    });
  });

  return byDimension;
};

const getChartDataFromReviewAnalysis = (
  reviewAnalysisData: { dimensions: string; review_date: string }[]
): Record<string, { name: string; score: number | null }[]> => {
  const byDimension = mapReviewAnalysisData(reviewAnalysisData);
  const chartData: Record<string, { name: string; score: number | null }[]> = {};
  for (const [dimensionName, dimensionData] of Object.entries(byDimension)) {
    chartData[dimensionName] = getDataForDimension(dimensionData);
  }
  return chartData;
};

export {
  getCategoryFromDb,
  getChartDataFromReviewAnalysis,
  getReviewAnalysisFromDb,
  mapReviewAnalysisData
};
