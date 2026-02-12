// TODO: Make call to ai, and display here in a graph
// TODO: MOVE the ai call to a background job once we are deployed to a server

import { notFound } from 'next/navigation';

import { Trends } from '@/components/trends/trends';
import { summarizeReview } from '@/lib/services/reviews-analysis';
import { createClient } from '@/lib/supabase/server';
import { normalizeReviewDate } from '@/lib/utils';
import { reviewAnalysisData } from '@/mocks/review-analysis';

type TPageProps = {
  searchParams: {
    ASIN: string;
  };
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

const getAiAnalysis = async (
  reviews: TReview[],
  dimensions: TDimension[]
): Promise<TReviewAnalysis[]> => {
  // reviews = reviews.slice(0, 1);
  const aiSummaries = await Promise.all(
    reviews.map((review) => summarizeReview({ review, dimensions }))
  );

  const supabase = await createClient();
  const { data, error } = await supabase.from('amazon_review_analysis').upsert(aiSummaries, {
    onConflict: 'review_id'
  });
  if (error) {
    console.error('Error inserting amazon review analysis: ', error);
  }

  return data ?? [];
};

const getReviews = async (asin: string): Promise<TReview[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from('amazon_reviews').select('*').eq('asin', asin);
  if (error) {
    console.error('Error fetching reviews: ', error);
    return [];
  }

  return data;
};

const getDimensions = async (categoryId: string): Promise<TDimension[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('product_categories_dimensions')
    .select(
      `
      id,
      product_category_id,
      dimension_id,
      dimensions (id, name)
    `
    )
    .eq('product_category_id', categoryId);
  if (error) {
    console.error('Error fetching dimensions: ', error);
    return [];
  }

  return data.map((dimension) => ({
    id: dimension.dimension_id,
    name: dimension.dimensions?.name ?? ''
  }));
};

const getCategory = async (asin: string): Promise<string | null> => {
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

  return data?.product_categories?.id;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN) {
    return notFound();
  }

  const asin = params.ASIN.trim().toUpperCase();

  const categoryId = await getCategory(asin);
  if (!categoryId) {
    return notFound();
  }

  const [reviews, dimensions] = await Promise.all([getReviews(asin), getDimensions(categoryId)]);

  // const aiSummaries = await getAiAnalysis(reviews, dimensions);

  const mappedReviewAnalysisData = mapReviewAnalysisData(reviewAnalysisData);

  return <Trends reviewAnalysisData={mappedReviewAnalysisData} />;
};

export default Page;
