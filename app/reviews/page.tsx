import { ApifyClient } from 'apify-client';
import { notFound } from 'next/navigation';

import { Reviews } from '@/components/reviews/reviews';
import { createClient } from '@/lib/supabase/server';
import { summarizeReviews } from '@/lib/services/reviews-analysis';

type TPageProps = {
  searchParams: {
    ASIN: string;
  };
};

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

const mapApiItemsToReviewItems = (items: TApiReviewItem[], amazonProductId: string): TReview[] => {
  return items.map((item) => ({
    asin: item.asin,
    product_title: item.productTitle,
    current_page: item.currentPage,
    review_id: item.reviewId,
    text: item.text,
    date: item.date,
    rating: item.rating,
    title: item.title,
    user_name: item.userName,
    number_of_helpful: item.numberOfHelpful,
    variation_id: item.variationId,
    profile_path: item.profilePath,
    variation_list: item.variationList,
    image_url_list: item.imageUrlList,
    video_url_list: item.videoUrlList,
    amazon_product_id: amazonProductId
  }));
};

const mapApiItemsToReviewSummaryItems = (
  items: TApiReviewSummaryItem[],
  amazonProductId: string
): TReviewSummary => {
  const firstItem = items[0];

  return {
    five_star_percentage: firstItem.reviewSummary.fiveStar.percentage,
    four_star_percentage: firstItem.reviewSummary.fourStar.percentage,
    three_star_percentage: firstItem.reviewSummary.threeStar.percentage,
    two_star_percentage: firstItem.reviewSummary.twoStar.percentage,
    one_star_percentage: firstItem.reviewSummary.oneStar.percentage,
    product_rating: firstItem.productRating,
    count_ratings: firstItem.countRatings,
    count_reviews: firstItem.countReviews,
    amazon_product_id: amazonProductId
  };
};

const checkProductExistsInDb = async (ASIN: string): Promise<TProduct | null> => {
  const supabase = await createClient();

  const { data, error } = await supabase.from('amazon_products').select('*').eq('asin', ASIN);

  if (error) {
    console.error('Error checking product existence:', error);
    return null;
  }

  return data[0] || null;
};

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
    .from('amazon_reviews_summary')
    .select('*')
    .eq('amazon_product_id', productId);
  if (reviewsSummaryError) {
    console.error('Error fetching amazon reviews summary: ', reviewsSummaryError);
    return { reviews: [], reviewsSummary: null };
  }

  return { reviews: data, reviewsSummary: reviewsSummaryData[0] };
};

const getReviewsDataFromApi = async (
  ASIN: string,
  productId: string
): Promise<{ reviews: TReview[]; reviewsSummary: TReviewSummary | null }> => {
  const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN
  });

  const input = {
    input: [
      {
        asin: ASIN,
        domainCode: 'com',
        sortBy: 'recent',
        maxPages: 1,
        reviewerType: 'all_reviews',
        formatType: 'current_format',
        mediaType: 'all_contents'
      }
    ]
  };

  const run = await client.actor(`${process.env.APIFY_ACTOR_ID}`).call(input);
  const { items } = await client.dataset(run.defaultDatasetId).listItems();

  const reviewItems = mapApiItemsToReviewItems(items as TApiReviewItem[], productId);
  const reviewSummaryItems = mapApiItemsToReviewSummaryItems(
    items as TApiReviewSummaryItem[],
    productId
  );

  const supabase = await createClient();

  const { error } = await supabase.from('amazon_reviews').upsert(reviewItems, {
    onConflict: 'review_id',
    ignoreDuplicates: true
  });
  if (error) {
    console.error('Error inserting amazon reviews: ', error);
  }

  const { error: reviewSummaryError } = await supabase
    .from('amazon_reviews_summary')
    .upsert(reviewSummaryItems, {
      onConflict: 'amazon_product_id'
    });
  if (reviewSummaryError) {
    console.error('Error inserting amazon review summaries: ', reviewSummaryError);
  }

  return { reviews: reviewItems, reviewsSummary: reviewSummaryItems };
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  // If no ASIN in params, return not found
  if (!params?.ASIN) {
    return notFound();
  }

  const asin = params.ASIN.trim().toUpperCase();

  // If product does not exist in database, return not found
  const product = await checkProductExistsInDb(asin);
  if (!product?.id) {
    return notFound();
  }

  // Try to get review data from database
  const { reviews, reviewsSummary } = await getReviewsDataFromDb(product.id);
  if (reviews.length > 0) {
    const reviewsAnalysis = await summarizeReviews(reviews);
    return (
      <Reviews
        product={product}
        reviewsData={reviews}
        reviewsSummaryData={reviewsSummary}
        reviewsAnalysis={reviewsAnalysis}
      />
    );
  }

  // If no review data from database, get review data from Apify API, insert into database, and return data
  const { reviews: apiReviews, reviewsSummary: apiReviewsSummary } = await getReviewsDataFromApi(
    asin,
    product.id
  );
  const reviewsAnalysis = await summarizeReviews(apiReviews);
  return (
    <Reviews
      product={product}
      reviewsData={apiReviews}
      reviewsSummaryData={apiReviewsSummary}
      reviewsAnalysis={reviewsAnalysis}
    />
  );
};

export default Page;
