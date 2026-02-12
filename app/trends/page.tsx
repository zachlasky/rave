import { notFound } from 'next/navigation';

import { Trends } from '@/components/trends/trends';
import { summarizeReview } from '@/lib/services/reviews-analysis';
import { createClient } from '@/lib/supabase/server';
import { mapReviewAnalysisData } from '@/lib/services/trends';
import { reviewAnalysisData } from '@/mocks/review-analysis';

type TPageProps = {
  searchParams: {
    ASIN: string;
  };
};

// const getAiAnalysis = async (
//   reviews: TReview[],
//   dimensions: TDimension[]
// ): Promise<TReviewAnalysis[]> => {
//   const aiSummaries = await Promise.all(
//     reviews.map((review) => summarizeReview({ review, dimensions }))
//   );

//   const supabase = await createClient();
//   const { data, error } = await supabase.from('amazon_review_analysis').upsert(aiSummaries, {
//     onConflict: 'review_id'
//   });
//   if (error) {
//     console.error('Error inserting amazon review analysis: ', error);
//   }

//   return data ?? [];
// };

// const getReviews = async (asin: string): Promise<TReview[]> => {
//   const supabase = await createClient();
//   const { data, error } = await supabase.from('amazon_reviews').select('*').eq('asin', asin);
//   if (error) {
//     console.error('Error fetching reviews: ', error);
//     return [];
//   }

//   return data;
// };

// const getDimensions = async (categoryId: string): Promise<TDimension[]> => {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from('product_categories_dimensions')
//     .select(
//       `
//       id,
//       product_category_id,
//       dimension_id,
//       dimensions (id, name)
//     `
//     )
//     .eq('product_category_id', categoryId);
//   if (error) {
//     console.error('Error fetching dimensions: ', error);
//     return [];
//   }

//   return data.map((dimension) => ({
//     id: dimension.dimension_id,
//     name: dimension.dimensions?.name ?? ''
//   }));
// };

// const getCategory = async (asin: string): Promise<string | null> => {
//   const supabase = await createClient();
//   const { data, error } = await supabase
//     .from('amazon_products')
//     .select(`product_categories (id)`)
//     .eq('asin', asin)
//     .single();
//   if (error) {
//     console.error('Error fetching dimensions: ', error);
//     return null;
//   }

//   return data?.product_categories?.id;
// };

const Page = async ({ searchParams }: TPageProps) => {
  // const params = await searchParams;

  // if (!params?.ASIN) {
  //   return notFound();
  // }

  // const asin = params.ASIN.trim().toUpperCase();

  // const categoryId = await getCategory(asin);
  // if (!categoryId) {
  //   return notFound();
  // }

  // const [reviews, dimensions] = await Promise.all([getReviews(asin), getDimensions(categoryId)]);

  // const aiSummaries = await getAiAnalysis(reviews, dimensions);

  const mappedReviewAnalysisData = mapReviewAnalysisData(reviewAnalysisData);

  return <Trends reviewAnalysisData={mappedReviewAnalysisData} />;
};

export default Page;
