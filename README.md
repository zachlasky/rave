<div align="center">
  <img src="public/logo.png" alt="RAVE CI" width="80" height="80" />
  <h1>RAVE CI</h1>
  <p><strong>AI-powered customer intelligence for products.</strong></p>
  <p>
    Turn raw Amazon product reviews into scored trends, improvement insights, and ready-to-run marketing campaigns.
  </p>
</div>

---

## What is RAVE CI?

RAVE CI analyzes customer reviews for a product and breaks sentiment down into **dimensions** that matter for that product type — e.g. *Taste & Flavor*, *Effectiveness*, *Packaging*, *Value for Money*. Each review is scored per dimension (0–10) with supporting evidence, and the app rolls those scores up into:

- **Trends** — how each dimension is scoring month over month
- **Insights** — AI-written recommendations grounded in *negative* feedback (what to fix)
- **Campaigns** — AI-written marketing angles grounded in *positive* feedback (what to amplify)

The result is a single dashboard that tells you both what customers love (lean into it) and what's dragging a product down (go fix it) — with the actual review evidence behind every call.

<div align="center">
  <img src="docs/screenshots/home.png" alt="RAVE CI dashboard" width="800" />
</div>

---

## Features

### 📦 Products
Register products by Amazon **ASIN** and assign each a category. The category determines which review dimensions are tracked (the taxonomy lives in [`lib/constants.ts`](lib/constants.ts) — protein powder gets *Mixability* and *Taste*, a topical cream gets *Absorption* and *Scent*, etc.). Products are scoped to your organization.

<div align="center">
  <img src="docs/screenshots/products.png" alt="Products" width="800" />
</div>

### 📈 Trends
Per-dimension area charts over a rolling 12-month window, built with Recharts. Each chart shows the monthly average score, month-over-month change, and a tooltip that surfaces the **top evidence quotes** from lower-scoring reviews so you can see *why* a dimension dipped. From here the app recommends the next action per dimension: **Generate Campaign** when the latest month is strong (≥ 8/10 and flat or improving), otherwise **Generate Insight**.

<div align="center">
  <img src="docs/screenshots/trends.png" alt="Trends" width="800" />
</div>

### 💡 Insights
AI-generated recommendations derived from **negative** sentiment (dimension score `< 8`) over the last 30 days. RAVE aggregates the supporting evidence and asks the model to write a concrete, dimension-specific improvement insight. Insights are grouped by dimension and can be **saved, favorited, or archived**.

<div align="center">
  <img src="docs/screenshots/insights.png" alt="Insights" width="800" />
</div>

### 📣 Campaigns
The mirror image of insights: AI-generated marketing angles derived from **positive** sentiment (dimension score `≥ 8`). RAVE turns what customers praise into campaign copy you can run. Also groupable, favoritable, and archivable.

<div align="center">
  <img src="docs/screenshots/campaigns.png" alt="Campaigns" width="800" />
</div>

### 💬 Reviews
The raw material: every stored review for a product, plus an at-a-glance review summary.

<div align="center">
  <img src="docs/screenshots/reviews.png" alt="Reviews" width="800" />
</div>

> **Guardrails on generation.** Insights and campaigns are rate-limited to **once per dimension per 7 days**, and won't regenerate unless there are **new reviews since the last run** — so you don't burn tokens re-analyzing stale data.

---

## How it works

```text
Amazon reviews ─▶ per-dimension scoring (0–10 + reasons + evidence + confidence)
                        │
                        ▼
              amazon_review_analysis
                        │
        ┌───────────────┼─────────────────────┐
        ▼               ▼                     ▼
     Trends         Insights              Campaigns
  (12-mo charts)  (negative evidence)   (positive evidence)
                   GPT-written           GPT-written
```

1. **Products** are keyed by ASIN and mapped to a category, which defines the dimensions to track.
2. **Reviews** are stored per product and scored across those dimensions (each analysis row carries `score`, `reasons`, `evidence`, and `confidence` — see [`mocks/review-analysis.ts`](mocks/review-analysis.ts) for the shape).
3. **Trends** aggregates analysis rows by month per dimension.
4. **Insights / Campaigns** pull the last 30 days of evidence — negative for insights, positive for campaigns — and pass it to OpenAI (`gpt-5-nano` via the Responses API) to generate copy.

---

## Tech stack

| Area | Choice |
|------|--------|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack), React 19 |
| Language | TypeScript |
| Auth & DB | [Supabase](https://supabase.com) — Postgres + magic-link (OTP) auth via `@supabase/ssr` |
| AI | [OpenAI](https://platform.openai.com) `gpt-5-nano` (Responses API) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Charts | [Recharts](https://recharts.org) |
| UI primitives | [Radix UI](https://www.radix-ui.com) (Dialog, Popover, Select), [lucide-react](https://lucide.dev) icons |
| Markdown | [react-markdown](https://github.com/remarkjs/react-markdown) (rich-text insights) |

Auth is enforced in [`proxy.ts`](proxy.ts) (the Next.js request middleware): every route except `/auth/*` redirects unauthenticated users to the login page. Multi-tenancy is modeled with `organizations` / `organization_members`.

---

## Getting started

### Prerequisites
- Node.js 20+
- A package manager (`pnpm`, `npm`, or `yarn`)
- A [Supabase](https://supabase.com) project
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Install

```bash
pnpm install
```

### Configure environment

Create a `.env.local` in the project root:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-anon/publishable-key>

# Base URL used for magic-link redirects
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=<your-openai-key>
```

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase anon/publishable key (safe for the browser **when Row-Level Security is enabled**) |
| `NEXT_PUBLIC_SITE_URL` | Origin the auth magic link redirects back to |
| `OPENAI_API_KEY` | Server-side key for generating insights & campaigns |

### Run

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with a magic link.

### Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start the dev server (Turbopack) |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |

---

## Database

> **Heads-up:** this repository contains the application only — **the Supabase schema/migrations are not included.** You'll need to provision the tables the app expects in your own Supabase project.

The app reads from / writes to these tables:

| Table | Role |
|-------|------|
| `organizations`, `organization_members` | Multi-tenant scoping |
| `amazon_products` | Products (ASIN, product line, variant, category) |
| `product_categories`, `product_categories_dimensions`, `dimensions` | Category → dimension taxonomy |
| `amazon_reviews`, `amazon_review_summaries` | Stored reviews and summaries |
| `amazon_review_analysis` | Per-review, per-dimension scores + evidence |
| *(insights / campaigns tables)* | Saved generations with favorite/archive flags |

Enable **Row-Level Security** on all tables before going to production — the publishable key ships to the browser, so RLS is your real access boundary.

---

## Screenshots

Screenshots referenced above live in [`docs/screenshots/`](docs/screenshots/). Expected files:

| File | Page |
|------|------|
| `home.png` | Home / landing (hero) |
| `products.png` | Products |
| `trends.png` | Trends |
| `insights.png` | Insights |
| `campaigns.png` | Campaigns |
| `reviews.png` | Reviews |
</content>
