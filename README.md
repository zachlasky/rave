# Rave Workers

A standalone Node.js + TypeScript service that powers the review-analytics
pipeline behind Rave. It runs as a set of scheduled background jobs — completely
independent from any front-end app — whose job is to keep a catalog of Amazon
products supplied with fresh reviews and turn those raw reviews into structured,
comparable quality scores.

## What it's for

Product reviews are messy: free-form text, inconsistent star ratings, spam, and
no common yardstick for comparing one product to another. This service exists to
solve that. It continuously pulls reviews for the products in its catalog,
normalizes them into a database, and uses an LLM to score each review against a
set of **dimensions** defined per product category (for example, "durability",
"value for money", or "ease of use"). The result is a clean, queryable dataset
where every review carries numeric, evidence-backed scores — the foundation for
ranking products, surfacing strengths and weaknesses, and powering review-driven
insights.

The work is split into two workers that run on independent schedules so scraping
and analysis can scale separately:

- **Scraper** (`src/worker/scrape-amazon-reviews.ts`) — Each run takes a batch of
  products that haven't been refreshed today (stalest first), fetches their
  recent reviews from the [Apify](https://apify.com) Amazon Reviews actor, and
  batch-upserts the reviews and rating summaries into the database. Products are
  cycled through over successive runs so the whole catalog stays current without
  any single run doing too much work.

- **Analyzer** (`src/worker/analyze-amazon-reviews.ts`) — Each run takes a batch
  of un-analyzed reviews, looks up the scoring dimensions for each product's
  category, and asks OpenAI (using structured output) to score the review across
  those dimensions — returning a 0–10 score, a confidence level, verbatim
  evidence snippets, key positives/negatives, and a spam/low-signal flag. Results
  are written back and the review is marked complete so it isn't processed again.

Both workers are built for unattended operation: they process work in batches,
run requests concurrently with retries so transient API failures don't sink a
whole run, and leave any failed items in the queue to be retried on the next run.
They're designed to be triggered as cron jobs (e.g. on [Railway](https://railway.app)),
running many times per day.

## Architecture at a glance

```
Amazon ──(Apify actor)──▶ Scraper ──▶ Supabase (reviews + summaries)
                                              │
                                              ▼
                          Analyzer ──(OpenAI)──▶ Supabase (dimension scores)
```

- **Storage** — [Supabase](https://supabase.com) (Postgres). Reviews, products,
  rating summaries, category dimensions, and per-review analysis each live in
  their own tables.
- **Scraping** — Apify's Amazon Reviews actor, called per product ASIN.
- **Analysis** — OpenAI structured output, with a strict scoring rubric that
  forces evidence-based, conservative, repeatable scores.

## Project layout

| Path | Purpose |
|------|---------|
| `src/worker/` | The cron entry points (scraper, analyzer) and their detailed docs. |
| `src/lib/` | Shared helpers: Supabase client, env config, concurrency/retry utilities. |
| `src/types/` | Shared TypeScript types for review and analysis shapes. |

For a deep dive into each worker's batching logic and tuning knobs, see
[`src/worker/README.md`](src/worker/README.md).

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (see below), then build
npm run build

# 3. Run a worker
npm run start:amazon-reviews-scraper
npm run start:amazon-reviews-analyzer
```

### Environment

Create a `.env.local` file (it is gitignored). The workers read:

| Variable | Purpose |
|----------|---------|
| `SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key (server-side; bypasses RLS). |
| `APIFY_API_TOKEN` | Apify API token for the scraper actor. |
| `APIFY_ACTOR_ID` | Apify actor ID for the Amazon Reviews Scraper. |
| `OPENAI_API_KEY` | OpenAI API key for review analysis. |
| `REVIEW_SCRAPE_BATCH_SIZE` | Products scraped per run (default `10`). |
| `REVIEW_SCRAPE_MAX_PAGES` | Review pages per product, 10 reviews/page, capped at 10 (default `1`). |
| `REVIEW_ANALYZE_BATCH_SIZE` | Reviews analyzed per run (default `100`). |

## Tech stack

TypeScript · Node.js · Supabase (Postgres) · Apify · OpenAI
