import { createClient } from '@/lib/supabase/server';

// Types specific to the API response
type TStarRating = {
  percentage: number;
};

type TApiReviewSummary = {
  fiveStar: TStarRating;
  fourStar: TStarRating;
  threeStar: TStarRating;
  twoStar: TStarRating;
  oneStar: TStarRating;
};

type TApiReviewSummaryItem = {
  reviewSummary: TApiReviewSummary;
  productRating: string;
  countRatings: number;
  countReviews: number;
};

type TApiReviewItem = {
  asin: string;
  productTitle: string;
  currentPage: number;
  reviewId: string;
  text: string;
  date: string;
  rating: number;
  title: string;
  userName: string;
  numberOfHelpful: number;
  variationId: string;
  profilePath: string;
  variationList: string[];
  imageUrlList: string[];
  videoUrlList: string[];
};

// Helper functions (kept internal to this file)

const getReviewsDataFromDb = async (
  productId: string
): Promise<{ reviews: TReview[]; reviewsSummary: TReviewSummary | null }> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('amazon_reviews')
    .select('*')
    .eq('amazon_product_id', productId);
  if (error) {
    console.error('Error fetching amazon reviews: ', error);
    return { reviews: [], reviewsSummary: null };
  }

  const { data: reviewsSummaryData, error: reviewsSummaryError } = await supabase
    .from('amazon_review_summaries')
    .select('*')
    .eq('amazon_product_id', productId);
  if (reviewsSummaryError) {
    console.error('Error fetching amazon reviews summary: ', reviewsSummaryError);
    return { reviews: [], reviewsSummary: null };
  }

  return { reviews: data, reviewsSummary: reviewsSummaryData[0] };
};

// Exported Services
const checkProductExistsInDb = async (ASIN: string): Promise<TProduct | null> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('amazon_products')
    .select('asin, id, product_line, variant, product_categories (name)')
    .eq('asin', ASIN);

  if (error) {
    console.error('Error checking product existence:', error);
    return null;
  }

  const row = data?.[0];
  if (!row) return null;

  const pc = row.product_categories as { name: string } | { name: string }[] | null;
  const categoryName = Array.isArray(pc) ? pc[0]?.name : pc?.name;

  return {
    asin: row.asin,
    id: row.id,
    product_line: row.product_line,
    variant: row.variant,
    product_category_id: categoryName ?? ''
  };
};

const getReviewsData = async (
  productId: string
): Promise<{ reviews: TReview[]; reviewsSummary: TReviewSummary | null }> => {
  const dbReviewsData = await getReviewsDataFromDb(productId);
  if (dbReviewsData?.reviews?.length > 0) {
    return dbReviewsData;
  }

  return { reviews: [], reviewsSummary: null };
};

export { checkProductExistsInDb, getReviewsData };
