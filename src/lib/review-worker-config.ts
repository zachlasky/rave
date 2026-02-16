/**
 * Shared config for review workers (scrape, analyze). Loads .env.local.
 * Only CONCURRENCY is shared; batch sizes live in each worker.
 */

import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

/** Concurrency for batch processing (env: REVIEW_WORKER_CONCURRENCY, default 10). */
export const CONCURRENCY = 10;
