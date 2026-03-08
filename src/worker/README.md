# Workers

Background jobs and cron workers for the Rave review pipeline.

---

## Scraper (`scrape-amazon-reviews.ts`)

The scraper syncs Amazon product reviews into the database. It is intended to run on a schedule (e.g. Railway cron): each run processes one batch of products and refreshes their reviews.

### What it does

1. **Batch selection** – Fetches the next batch of products from `amazon_products` that haven’t been synced today (or ever). Products are ordered by `last_synced_at` ascending (stalest first) so the whole catalog gets refreshed over time.
2. **Apify fetch** – For each product, calls the Apify Amazon Reviews Scraper actor with the product’s ASIN. Reviews are requested sorted by **recent**, with a configurable number of pages per product (10 reviews per page).
3. **Batch write** – Collects all scraped reviews and review summaries, then does a single batch upsert into `amazon_reviews` (by `review_id`) and `amazon_review_summaries` (by `amazon_product_id`) to minimize DB round-trips.
4. **Mark synced** – Sets `last_synced_at` on successfully synced products so the next cron run prioritizes other products.

Concurrency and retries are handled via `processWithConcurrency` and `retry` so transient Apify/network failures don’t fail the whole batch.

### Environment variables

| Variable | Purpose |
|----------|---------|
| `APIFY_API_TOKEN` | Apify API token for the scraper actor. |
| `APIFY_ACTOR_ID` | Apify actor ID for the Amazon Reviews Scraper. |
| `REVIEW_SCRAPE_BATCH_SIZE` | Number of products to scrape per run (default: `10`). |
| `REVIEW_SCRAPE_MAX_PAGES` | Max number of review pages per product; 10 reviews per page, and the API caps at 10 pages (100 reviews). Default: `1`. |

Supabase is configured via your usual worker Supabase env vars (see `../lib/`).

### Production: using max pages = 10

In production you’ll typically want more reviews per product for better analysis. Set:

```bash
REVIEW_SCRAPE_MAX_PAGES=10
```

That tells the Apify actor to fetch up to **10 pages** per product (up to **100 reviews** per product per run). The scraper code passes this value as `maxPages` in the actor input; the default of `1` keeps runs small for local or low-volume use, while `10` in prod gives you the full 100-review cap per product per sync.

---

## Analyze worker (`analyze-amazon-reviews.ts`)

The analyze worker scores scraped reviews using OpenAI and writes structured analysis into the database. It is intended to run on a schedule (e.g. Railway cron): each run processes one batch of reviews that are not yet marked complete.

### What it does

1. **Batch selection** – Fetches the next batch of rows from `amazon_reviews` where `analysis_status` is null or not `'complete'`, ordered by `id` ascending (oldest first) so backlog is cleared in order.
2. **Prefetch categories and dimensions** – For all unique ASINs in the batch, resolves product category (via `amazon_products` → `product_categories`) and loads scoring dimensions for that category from `product_categories_dimensions` → `dimensions`. This avoids one DB round-trip per review.
3. **OpenAI analysis** – For each review, calls OpenAI (structured output) with the review text and metadata plus the category’s dimensions. The model returns dimension scores (0–10 or null), confidence, evidence snippets, reasons, key positives/negatives, a spam/low-signal flag, and optional notes. Review text is capped at 1500 characters to limit input tokens.
4. **Batch write** – Upserts all analyses into `amazon_review_analysis` (on conflict: `review_id`), then sets `analysis_status` to `'complete'` for those reviews so they are not picked again.

Concurrency and retries are used so transient OpenAI/network failures don’t fail the whole batch; failed reviews stay in the backlog for the next run.

### Environment variables

| Variable | Purpose |
|----------|---------|
| `OPENAI_API_KEY` | OpenAI API key for the analysis model. |
| `REVIEW_ANALYZE_BATCH_SIZE` | Number of reviews to analyze per run (default: `100`). |

Supabase is configured via your usual worker Supabase env vars (see `../lib/`).

---

## Generate product insights (`generate-product-insights.ts`)

The insights worker aggregates dimension scores from `amazon_review_analysis` and generates marketing campaigns and product insights for the seller dashboard. It is intended to run **weekly** (e.g. Railway cron).

### What it does

1. **Batch selection** – Fetches product ids that have review analyses. Skips products updated in the last 7 days (regenerate once per week per product). Among eligible products, orders by stalest first (never processed or oldest `product_insights.updated_at`). Processes up to `PRODUCT_INSIGHTS_BATCH_SIZE` products per run (default: `10`).
2. **Aggregation** – For each product, aggregates dimension scores across all analyses (confidence-weighted average). Splits into positive (score ≥ 7) and negative (score < 7).
3. **Top dimensions** – Picks top 3 positive dimensions for marketing campaigns, top 3 negative dimensions for insights.
4. **OpenAI generation** – Generates 3 marketing campaign ideas (from positive dimensions + evidence) and 3 actionable product insights (from negative dimensions + evidence).
5. **Batch write** – Upserts into `product_insights` (on conflict: `amazon_product_id`).

### Output structure

- **campaigns**: Array of `{ dimension_id, dimension_name, evidence, generated_ad }` — for seller UI, each with customer quotes and AI-generated ad copy.
- **insights**: Array of `{ dimension_id, dimension_name, evidence, generated_insight }` — actionable improvement suggestions.

### Environment variables

| Variable | Purpose |
|----------|---------|
| `OPENAI_API_KEY` | OpenAI API key for campaign/insight generation. |
| `PRODUCT_INSIGHTS_BATCH_SIZE` | Number of products to process per run (default: `10`). |

### Database

Run the migration to create the output table:

```bash
# If using Supabase CLI
supabase db push
```

Or apply `supabase/migrations/20250307000000_create_product_insights.sql` manually.
