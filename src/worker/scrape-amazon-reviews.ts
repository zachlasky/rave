/**
 * Amazon reviews scrape worker.
 *
 * Designed for Railway cron: each run processes one batch of products (stalest first via
 * last_synced_at), with concurrency and retries. Run the cron multiple times per day so
 * all products get refreshed over time.
 */

import { ApifyClient } from 'apify-client';
import dotenv from 'dotenv';

import { createWorkerSupabaseClient } from '../lib/supabase.js';

// --- Types (Apify + DB shapes) ---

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

// --- Config ---

dotenv.config({ path: '.env.local' });

const CONCURRENCY = 10; // Number of products to scrape concurrently
const BATCH_SIZE = process.env.REVIEW_SCRAPE_BATCH_SIZE
  ? parseInt(process.env.REVIEW_SCRAPE_BATCH_SIZE, 10) || 10
  : 10; // Number of products to scrape per batch
const MAX_PAGES = process.env.REVIEW_SCRAPE_MAX_PAGES
  ? parseInt(process.env.REVIEW_SCRAPE_MAX_PAGES, 10) || 1
  : 1; // Maximum number of pages (10 Amazon reviews per page) to scrape per product. Can't exceed 10 (100 reviews).

// --- Utility functions ---

/** Retries a promise-returning function with exponential backoff. Used for Apify + DB calls. */
async function retry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries === 0) throw err;
    await new Promise((res) => setTimeout(res, delay));
    return retry(fn, retries - 1, delay * 2);
  }
}

/** Returns the start of today in UTC. */
function getStartOfTodayUTC(): string {
  const now = new Date();
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );
  return start.toISOString();
}

// --- Mappers: Apify API response → our DB shape ---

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

/** Fetches recent reviews for one product from Apify and maps to our DB shape. */
async function fetchReviewsFromApify(
  ASIN: string,
  productId: string
): Promise<{ reviewItems: TReview[]; reviewSummary: TReviewSummary }> {
  const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN
  });

  const input = {
    input: [
      {
        asin: ASIN,
        domainCode: 'com',
        sortBy: 'recent',
        maxPages: MAX_PAGES,
        reviewerType: 'all_reviews',
        formatType: 'current_format',
        mediaType: 'all_contents'
      }
    ]
  };

  const run = await client.actor(`${process.env.APIFY_ACTOR_ID}`).call(input);
  const { items } = await client.dataset(run.defaultDatasetId).listItems();

  const reviewItems = mapApiItemsToReviewItems(items as TApiReviewItem[], productId);
  const reviewSummary = mapApiItemsToReviewSummaryItems(
    items as TApiReviewSummaryItem[],
    productId
  );

  return { reviewItems, reviewSummary };
}

/** Saves reviews and review summary for one product to Supabase (upserts: insert or update on conflict). */
async function saveReviewsAndSummary(
  reviewItems: TReview[],
  reviewSummary: TReviewSummary
): Promise<void> {
  const supabase = createWorkerSupabaseClient();

  const [reviewsResult, summaryResult] = await Promise.all([
    supabase.from('amazon_reviews').upsert(reviewItems, {
      onConflict: 'review_id',
      ignoreDuplicates: true
    }),
    supabase.from('amazon_review_summaries').upsert(reviewSummary, {
      onConflict: 'amazon_product_id'
    })
  ]);

  if (reviewsResult.error) {
    console.error('Error inserting amazon reviews: ', reviewsResult.error);
  }
  if (summaryResult.error) {
    console.error('Error inserting amazon review summaries: ', summaryResult.error);
  }
}

/**
 * Fetches recent reviews for one product from Apify, then upserts into amazon_reviews
 * and amazon_review_summaries. Call this inside retry() for transient failures.
 */
const getReviewsDataFromApifyAPI = async (
  ASIN: string,
  productId: string
): Promise<{ reviews: TReview[]; reviewsSummary: TReviewSummary | null }> => {
  const { reviewItems, reviewSummary } = await fetchReviewsFromApify(ASIN, productId);
  await saveReviewsAndSummary(reviewItems, reviewSummary);
  return { reviews: reviewItems, reviewsSummary: reviewSummary };
};

// --- Batch selection (stalest first via last_synced_at on amazon_products table) ---

/** Returns the next batch of products to sync: only products not yet synced today, stalest first. */
const getProductsBatch = async (limit: number): Promise<{ asin: string; id: string }[]> => {
  const supabase = createWorkerSupabaseClient();
  const startOfToday = getStartOfTodayUTC();
  const { data, error } = await supabase
    .from('amazon_products')
    .select('asin, id')
    .or(`last_synced_at.is.null,last_synced_at.lt.${startOfToday}`)
    .order('last_synced_at', { ascending: true, nullsFirst: true })
    .limit(limit);
  if (error) {
    console.error('Error fetching products batch: ', error);
    return [];
  }
  return data ?? [];
};

/** Marks the given products as just-synced so the next run picks other products first. */
const setLastSyncedAt = async (productIds: string[]): Promise<void> => {
  if (!productIds.length) return;
  const supabase = createWorkerSupabaseClient();
  const { error } = await supabase
    .from('amazon_products')
    .update({ last_synced_at: new Date().toISOString() })
    .in('id', productIds);
  if (error) console.error('Error updating last_synced_at: ', error);
};

/** Runs `fn` on items in chunks of size `concurrency` so we don't overload Apify/DB. */
async function processWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const chunk = items.slice(i, i + concurrency);
    const chunkResults = await Promise.all(chunk.map(fn));
    results.push(...chunkResults);
  }
  return results;
}

// --- Entry: one batch per cron run ---

async function run() {
  // 1. Get next batch (stalest / never-synced products)
  const products = await getProductsBatch(BATCH_SIZE);

  if (!products.length) {
    console.log('No products to process.');
    return;
  }

  // 2. Process each product with concurrency; retry each one (exponential backoff), then track success/failure
  const results = await processWithConcurrency(
    products,
    CONCURRENCY,
    async (product): Promise<boolean> => {
      try {
        await retry(() => getReviewsDataFromApifyAPI(product.asin, product.id));
        return true;
      } catch (err) {
        console.error(`Failed to scrape reviews for product ${product.id} (${product.asin}):`, err);
        return false;
      }
    }
  );

  // 3. Only advance last_synced_at for products we successfully synced (failed ones stay "due")
  const processed = results.filter(Boolean).length;
  const failed = results.length - processed;
  const successfulIds = products.filter((_, i) => results[i]).map((p) => p.id);

  await setLastSyncedAt(successfulIds);

  console.log(
    `Batch complete: processed ${processed}, failed ${failed}, updated last_synced_at for ${successfulIds.length} products.`
  );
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
