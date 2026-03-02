/**
 * Amazon reviews analyze worker.
 *
 * Designed for Railway cron: each run processes one batch of reviews (analysis_status not
 * complete), with concurrency and retries. Run the cron regularly so all scraped reviews
 * get dimension scores and analysis_status set to 'complete'.
 */

import OpenAI from 'openai';

import '../lib/review-worker-config.js';
import { createWorkerSupabaseClient } from '../lib/supabase.js';
import { processWithConcurrency, retry } from '../lib/worker-utils.js';

import type { TReview } from '../types/amazon-review-types.js';

// --- Types (DB + OpenAI shapes) ---

type TSummarizeReviewProps = {
  review: TReview;
  dimensions: TDimension[];
};

type TDimension = {
  id: string;
  name: string;
};

type TReviewAnalysis = {
  asin: string;
  amazon_product_id: string;
  review_date: string;
  review_id: string;
  language: string;
  dimensions: {
    id: string;
    name: string;
    score: number | null;
    confidence: number;
    evidence: string[];
    reasons: string[];
  }[];
  key_positives: string[];
  key_negatives: string[];
  is_spam_or_low_signal: boolean;
  notes: string;
};

// --- Config ---

// Number of reviews to analyze concurrently
const CONCURRENCY = 30;
// Number of reviews to analyze per batch
const BATCH_SIZE = process.env.REVIEW_ANALYZE_BATCH_SIZE
  ? parseInt(process.env.REVIEW_ANALYZE_BATCH_SIZE, 10) || 100
  : 100;

// --- Batch selection (reviews where analysis_status is not 'complete') ---

/** Returns the next batch of reviews to analyze: not yet complete, oldest first. */
const getReviewsBatch = async (limit: number): Promise<TReview[]> => {
  const supabase = createWorkerSupabaseClient();
  const { data, error } = await supabase
    .from('amazon_reviews')
    .select('*')
    .or('analysis_status.is.null,analysis_status.neq.complete')
    .order('id', { ascending: true })
    .limit(limit);
  if (error) {
    console.error('Error fetching reviews batch: ', error);
    return [];
  }
  return data ?? [];
};

/** Sets analysis_status to 'complete' for the given review ids. */
const setAnalysisStatusComplete = async (reviewIds: string[]): Promise<void> => {
  if (!reviewIds.length) return;
  const supabase = createWorkerSupabaseClient();
  const { error } = await supabase
    .from('amazon_reviews')
    .update({ analysis_status: 'complete' })
    .in('id', reviewIds);
  if (error) console.error('Error updating analysis_status: ', error);
};

/** Upserts analysis results into amazon_review_analysis (on conflict: review_id). */
const upsertAnalysis = async (analyses: TReviewAnalysis[]): Promise<void> => {
  if (!analyses.length) return;
  const supabase = createWorkerSupabaseClient();
  const { error } = await supabase.from('amazon_review_analysis').upsert(analyses, {
    onConflict: 'review_id'
  });
  if (error) console.error('Error upserting amazon review analysis: ', error);
};

// --- DB: category & dimensions (for scoring rubric) ---

/** Fetches dimension ids and names for a product category. */
const getDimensions = async (categoryId: string): Promise<TDimension[]> => {
  const supabase = createWorkerSupabaseClient();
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

  return data.map(
    (row: {
      dimension_id: string;
      dimensions: { id: string; name: string } | { id: string; name: string }[] | null;
    }) => {
      const dim = Array.isArray(row.dimensions) ? row.dimensions[0] : row.dimensions;
      return { id: row.dimension_id, name: dim?.name ?? '' };
    }
  );
};

/** Resolves product category id for an ASIN (via amazon_products → product_categories). */
const getCategory = async (asin: string): Promise<string | null> => {
  const supabase = createWorkerSupabaseClient();
  const { data, error } = await supabase
    .from('amazon_products')
    .select(`product_categories (id)`)
    .eq('asin', asin)
    .single();
  if (error) {
    console.error('Error fetching dimensions: ', error);
    return null;
  }

  const categories = data?.product_categories;
  const category = Array.isArray(categories) ? categories[0] : categories;
  return (category as { id: string } | null)?.id ?? null;
};

/** Prefetches category and dimensions for all unique ASINs in the batch (one DB round per ASIN/category instead of per review). */
async function prefetchCategoriesAndDimensions(reviews: TReview[]): Promise<{
  asinToCategory: Map<string, string | null>;
  categoryToDimensions: Map<string, TDimension[]>;
}> {
  const uniqueAsins = [...new Set(reviews.map((r) => r.asin))];
  const asinToCategory = new Map<string, string | null>();
  await Promise.all(
    uniqueAsins.map(async (asin) => {
      const categoryId = await getCategory(asin);
      asinToCategory.set(asin, categoryId);
    })
  );

  const uniqueCategoryIds = [...new Set([...asinToCategory.values()].filter(Boolean) as string[])];
  const categoryToDimensions = new Map<string, TDimension[]>();
  await Promise.all(
    uniqueCategoryIds.map(async (categoryId) => {
      const dimensions = await getDimensions(categoryId);
      categoryToDimensions.set(categoryId, dimensions);
    })
  );

  return { asinToCategory, categoryToDimensions };
}

// --- Analysis (OpenAI) ---

/** Scores one review across category dimensions via OpenAI; returns structured analysis. */
async function analyzeReview({
  review,
  dimensions
}: TSummarizeReviewProps): Promise<TReviewAnalysis> {
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  // Cap review text to reduce input tokens for very long reviews
  const reviewText =
    typeof review.text === 'string' && review.text.length > 1500
      ? review.text.slice(0, 1500) + '...'
      : review.text;

  const response = await client.responses.create({
    model: 'gpt-5-nano',
    input: `
      ROLE
      You are a meticulous and unbiased product review analyst. Your job is to evaluate a SINGLE customer review and convert it into consistent, evidence-based numeric scores across multiple product-quality dimensions.
      You must be strict, conservative, and repeatable. Do not invent information. Do not use outside knowledge. Use ONLY what is explicitly stated or clearly implied in the review text and the provided metadata.
      
      CONTEXT
      Product metadata:
      - asin: ${review.asin},
      - amazon_product_id: ${review.amazon_product_id},
      - product_title: ${review.product_title},
      - review_date: ${review.date},
      - review_id: ${review.review_id},
      - review_rating: ${review.rating},
      - review_title: ${review.title},
      - review_text: ${reviewText},
      - users_who_found_review_helpful: ${review.number_of_helpful},
      
      TASK
      Analyze the single review above and score the product across the defined dimensions below.
      
      For EACH dimension:
      - Assign a numeric score from 0 to 10 OR null if there is insufficient evidence.
      - Assign a confidence score from 0.0 to 1.0.
      - Provide 1 short evidence snippet copied verbatim from the review (max 15 words).
      - Provide one short reason explaining why the score was assigned.
      
      If the review does NOT clearly mention or imply a dimension:
      - Set "score" to null
      - Set "confidence" to 0
      - Set "reasons" to ["insufficient_evidence"]
      - Leave "evidence" empty
      
      SCORING RUBRIC (0–10)
      - 0–2 = very poor
      - 3–4 = poor
      - 5–6 = acceptable / mixed / neutral
      - 7–8 = good
      - 9–10 = excellent
      
      CALIBRATION RULES
      - Start from 5 and move only with evidence.
      - Strong language moves 2–4 points.
      - Mild language moves 1–2 points.
      - Multiple concrete details may adjust +1.
      - If star_rating conflicts with text, trust text and reduce confidence.
      - Absence of evidence is NOT neutrality.
      
      DIMENSIONS TO SCORE
      ${dimensions.map((dimension, index) => `${index + 1}) ${dimension.name}`).join('\n')}
      
      ADDITIONAL OUTPUTS
      - key_positives (max 2)
      - key_negatives (max 2)
      - is_spam_or_low_signal (boolean)
      - notes (one short line or omit if empty)
      
      OUTPUT FORMAT (STRICT)
      Return ONLY valid JSON in the following structure:
      {
        "asin": "string",
        "amazon_product_id": "string",
        "review_date": "string",
        "review_id": "string",
        "language": "string",
        "dimensions": [
          ${dimensions
            .map(
              (dimension) =>
                `{ "id": "${dimension.id}", "name": "${dimension.name}", "score": <number 0-10 or null>, "confidence": <number 0.0-1.0>, "evidence": ["string"], "reasons": ["string"] }`
            )
            .join(',\n')}
        ],
        "key_positives": ["string"],
        "key_negatives": ["string"],
        "is_spam_or_low_signal": <boolean>,
        "notes": "string"
      }
    `
  });

  return JSON.parse(response.output_text);
}

// --- Entry: one batch per cron run ---

async function run() {
  // 1. Get next batch (reviews not yet analyzed)
  const reviews = await getReviewsBatch(BATCH_SIZE);

  if (!reviews.length) {
    console.log('No reviews to analyze.');
    return;
  }

  // 2. Prefetch categories and dimensions for unique ASINs/categories (avoids N DB calls per review)
  const { asinToCategory, categoryToDimensions } = await prefetchCategoriesAndDimensions(reviews);

  // 3. Process each review with concurrency: look up category + dimensions, call OpenAI; collect analyses and successful review ids
  type Result = { analysis: TReviewAnalysis; reviewId: string } | null;
  const results = await processWithConcurrency(
    reviews,
    CONCURRENCY,
    async (review): Promise<Result> => {
      if (!review.id) {
        console.error('Review missing id, skipping:', review.review_id);
        return null;
      }
      try {
        const categoryId = asinToCategory.get(review.asin) ?? null;
        if (!categoryId) {
          console.error(`No category for asin ${review.asin}, skipping review ${review.id}`);
          return null;
        }
        const dimensions = categoryToDimensions.get(categoryId) ?? [];
        if (!dimensions.length) {
          console.error(`No dimensions for category ${categoryId}, skipping review ${review.id}`);
          return null;
        }
        const analysis = await retry(() => analyzeReview({ review, dimensions }));
        return { analysis, reviewId: review.id };
      } catch (err) {
        console.error(`Failed to analyze review ${review.id} (${review.review_id}):`, err);
        return null;
      }
    }
  );

  const successful = results.filter(
    (r): r is { analysis: TReviewAnalysis; reviewId: string } => r !== null
  );
  const analyses = successful.map((r) => r.analysis);
  const reviewIds = successful.map((r) => r.reviewId);

  // 4. Upsert analyses to amazon_review_analysis, then set analysis_status = 'complete'
  await upsertAnalysis(analyses);
  await setAnalysisStatusComplete(reviewIds);

  // 5. Log batch summary
  const processed = successful.length;
  const failed = results.length - processed;
  console.log(
    `Batch complete: processed ${processed}, failed ${failed}, upserted ${analyses.length} analyses, set analysis_status=complete for ${reviewIds.length} reviews.`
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
