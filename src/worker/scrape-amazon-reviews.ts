import { ApifyClient } from 'apify-client';
import dotenv from 'dotenv';

import { createWorkerSupabaseClient } from '../lib/supabase.js';

// When testing locally, load environment variables from .env.local file
dotenv.config({ path: '.env.local' });

type TReview = {
  asin: string;
  title: string;
  text: string;
  rating: number;
  id?: string;
  product_title?: string;
  current_page?: number;
  review_id?: string;
  date?: string;
  user_name?: string;
  number_of_helpful?: number;
  variation_id?: string;
  profile_path?: string;
  image_url_list?: string[];
  variation_list?: string[];
  video_url_list?: string[];
  amazon_product_id?: string;
  analysis_status?: string;
};

type TReviewSummary = {
  five_star_percentage: number;
  four_star_percentage: number;
  three_star_percentage: number;
  two_star_percentage: number;
  one_star_percentage: number;
  product_rating: string;
  count_ratings: number;
  count_reviews: number;
  amazon_product_id?: string;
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
    amazon_product_id: amazonProductId,
    analysis_status: 'pending'
  }));
};

const getReviewsDataFromApifyAPI = async (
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

  const supabase = createWorkerSupabaseClient();

  const { error } = await supabase.from('amazon_reviews').upsert(reviewItems, {
    onConflict: 'review_id',
    ignoreDuplicates: true
  });
  if (error) {
    console.error('Error inserting amazon reviews: ', error);
  }

  const { error: reviewSummaryError } = await supabase
    .from('amazon_review_summaries')
    .upsert(reviewSummaryItems, {
      onConflict: 'amazon_product_id'
    });
  if (reviewSummaryError) {
    console.error('Error inserting amazon review summaries: ', reviewSummaryError);
  }

  return { reviews: reviewItems, reviewsSummary: reviewSummaryItems };
};

const getProductsData = async (): Promise<{ asin: string; id: string }[]> => {
  const supabase = createWorkerSupabaseClient();

  const { data, error } = await supabase.from('amazon_products').select('asin, id');
  if (error) {
    console.error('Error fetching products: ', error);
    return [];
  }

  return data;
};

// Run the worker on all products and insert reviews and reviews summary into the database
async function run() {
  const products = await getProductsData();
  if (!products.length) throw new Error('No products found');

  for (const product of products) {
    await getReviewsDataFromApifyAPI(product.asin, product.id);
  }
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
