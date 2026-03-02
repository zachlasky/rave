/**
 * Amazon reviews scrape worker.
 *
 * Designed for Railway cron: each run processes one batch of products (stalest first via
 * last_synced_at), with concurrency and retries. Run the cron multiple times per day so
 * all products get refreshed over time.
 */

import { ApifyClient } from 'apify-client';

import '../lib/review-worker-config.js';
import { createWorkerSupabaseClient } from '../lib/supabase.js';
import { processWithConcurrency, retry } from '../lib/worker-utils.js';

import type { TReview } from '../types/amazon-review-types.js';

// --- Types (Apify + DB shapes) ---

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

// Number of products to scrape concurrently
const CONCURRENCY = 20;
// Number of products to scrape per batch
const BATCH_SIZE = process.env.REVIEW_SCRAPE_BATCH_SIZE
  ? parseInt(process.env.REVIEW_SCRAPE_BATCH_SIZE, 10) || 10
  : 10;
// Max pages per product (10 reviews per page). Can't exceed 10 (100 reviews).
const MAX_PAGES = process.env.REVIEW_SCRAPE_MAX_PAGES
  ? parseInt(process.env.REVIEW_SCRAPE_MAX_PAGES, 10) || 1
  : 1;

// --- Utility functions ---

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
        // TODO: revert to 'com' after Apify fixes bug on their end
        domainCode: 'co.uk',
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

/** Upserts all reviews and all summaries in one batch (fewer DB round-trips than per-product saves). */
async function saveReviewsAndSummariesBatch(
  allReviewItems: TReview[],
  allSummaries: TReviewSummary[]
): Promise<void> {
  const supabase = createWorkerSupabaseClient();

  const [reviewsResult, summaryResult] = await Promise.all([
    allReviewItems.length > 0
      ? supabase.from('amazon_reviews').upsert(allReviewItems, {
          onConflict: 'review_id',
          ignoreDuplicates: true
        })
      : { error: null },
    allSummaries.length > 0
      ? supabase.from('amazon_review_summaries').upsert(allSummaries, {
          onConflict: 'amazon_product_id'
        })
      : { error: null }
  ]);

  if (reviewsResult.error) {
    console.error('Error inserting amazon reviews: ', reviewsResult.error);
  }
  if (summaryResult.error) {
    console.error('Error inserting amazon review summaries: ', summaryResult.error);
  }
}

/**
 * Fetches recent reviews for one product from Apify (no DB write). Call inside retry() for transient failures.
 * Writes are batched in run() to reduce DB round-trips.
 */
const getReviewsDataFromApifyAPI = async (
  ASIN: string,
  productId: string
): Promise<{ reviews: TReview[]; reviewSummary: TReviewSummary | null }> => {
  const { reviewItems, reviewSummary } = await fetchReviewsFromApify(ASIN, productId);
  return { reviews: reviewItems, reviewSummary };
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

// --- Entry: one batch per cron run ---

async function run() {
  // 1. Get next batch (stalest / never-synced products)
  const products = await getProductsBatch(BATCH_SIZE);

  if (!products.length) {
    console.log('No products to process.');
    return;
  }

  // 2. Process each product with concurrency (fetch from Apify only; no DB write per product)
  type ScrapeResult = { reviews: TReview[]; reviewSummary: TReviewSummary | null } | null;
  const results = await processWithConcurrency(
    products,
    CONCURRENCY,
    async (product): Promise<ScrapeResult> => {
      try {
        return await retry(() => getReviewsDataFromApifyAPI(product.asin, product.id));
      } catch (err) {
        console.error(`Failed to scrape reviews for product ${product.id} (${product.asin}):`, err);
        return null;
      }
    }
  );

  // 3. Batch upsert all reviews and summaries in one go (fewer DB round-trips)
  const successful = results.filter(
    (r): r is { reviews: TReview[]; reviewSummary: TReviewSummary | null } => r !== null
  );
  const allReviewItems = successful.flatMap((r) => r.reviews);
  const allSummaries = successful
    .map((r) => r.reviewSummary)
    .filter((s): s is TReviewSummary => s !== null);
  await saveReviewsAndSummariesBatch(allReviewItems, allSummaries);

  // 4. Only advance last_synced_at for products we successfully synced (failed ones stay "due")
  const processed = successful.length;
  const failed = results.length - processed;
  const successfulIds = products.filter((_, i) => results[i] !== null).map((p) => p.id);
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
