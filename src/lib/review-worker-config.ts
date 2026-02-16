/**
 * Shared config for review workers (scrape, analyze). Loads .env.local.
 * Only CONCURRENCY is shared; batch sizes live in each worker.
 */

import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
