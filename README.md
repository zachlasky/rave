<div align="center">
  <img src="apps/web/public/logo.png" alt="RAVE" width="80" height="80" />
  <h1>RAVE</h1>
  <p><strong>AI-powered customer intelligence from Amazon reviews.</strong></p>
</div>

---

This is the monorepo for the full RAVE system. It consolidates two independently
deployed projects that share one Supabase database and one review-scoring model:

| Package | What it does | Stack | Deploys to |
|---------|--------------|-------|------------|
| [`apps/web`](apps/web) | Dashboard — products, trends, insights, campaigns | Next.js 16 · Supabase · OpenAI | Vercel-style web host |
| [`apps/workers`](apps/workers) | Cron pipeline — scrapes reviews and scores them | Node · Apify · Supabase · OpenAI | Railway-style cron |

## How they fit together

```text
Amazon ─(Apify)─▶ workers: scrape ─▶ Supabase ─▶ workers: score (OpenAI)
                                         │
                                         ▼
                                   web: read & present
                              (trends · insights · campaigns)
```

The **workers** keep Supabase supplied with fresh, dimension-scored reviews
(`amazon_review_analysis`). The **web** app reads that data and turns it into the
dashboard. Neither knows about the other directly — Supabase is the contract
between them.

## Getting started

Each package is self-contained, with its own `package.json`, lockfile, and setup
instructions. There is **no shared install step** — work in whichever package you
need:

```bash
# Web dashboard
cd apps/web && pnpm install && pnpm dev

# Workers
cd apps/workers && npm install && npm run build
```

See each package's README for full setup, environment variables, and scripts:

- **[apps/web/README.md](apps/web/README.md)** — product overview, features, screenshots, env
- **[apps/workers/README.md](apps/workers/README.md)** — pipeline architecture, batching, cron
- **[apps/workers/src/worker/README.md](apps/workers/src/worker/README.md)** — per-worker tuning knobs

## A note on environment & the shared database

Both apps talk to the **same Supabase project** but with different keys, by design:

- `apps/web` uses the **publishable/anon key** in the browser and relies on
  Row-Level Security as its access boundary.
- `apps/workers` uses the **service-role key** server-side (bypasses RLS) to do
  bulk scraping and analysis.

Keep their `.env.local` files separate and per-package — they are not shared.
