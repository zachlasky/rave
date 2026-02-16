/**
 * Shared config for review workers (scrape, analyze). Loads .env.local and exports
 * batch sizes, concurrency, and derived constants so both workers stay in sync.
 */

import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

/** Number of products to scrape per batch (env: REVIEW_SCRAPE_BATCH_SIZE, default 10). */
export const SCRAPE_BATCH_SIZE = process.env.REVIEW_SCRAPE_BATCH_SIZE
  ? parseInt(process.env.REVIEW_SCRAPE_BATCH_SIZE, 10) || 10
  : 10;

/** Max pages to scrape per product (env: REVIEW_SCRAPE_MAX_PAGES, default 1). 10 reviews per page. */
export const SCRAPE_MAX_PAGES = process.env.REVIEW_SCRAPE_MAX_PAGES
  ? parseInt(process.env.REVIEW_SCRAPE_MAX_PAGES, 10) || 1
  : 1;

/** Concurrency for batch processing (env: REVIEW_WORKER_CONCURRENCY, default 10). */
export const CONCURRENCY = 10;
