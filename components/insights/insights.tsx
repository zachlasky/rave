'use client';

import Link from 'next/link';

import type { TProductInsight } from '@/lib/services/insights';

type TInsightsProps = {
  insights: TProductInsight[];
  asin?: string;
  productLine?: string;
  variant?: string;
};

const Insights = ({ insights, asin, productLine, variant }: TInsightsProps) => {
  return (
    <div className="flex flex-col gap-12 w-full pt-8 px-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {productLine && variant ? (
            <>
              <span className="text-chart-4">Insights</span> for {productLine} — {variant}
            </>
          ) : (
            <span className="text-chart-4">Insights</span>
          )}
        </h2>
        {asin && (
          <div className="flex items-center gap-2">
            <Link
              href={`/trends?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-chart-2/50 bg-chart-2/10 px-4 py-2 text-sm font-medium text-chart-2 hover:bg-chart-2/20 transition-colors">
              Trends
            </Link>
            <Link
              href={`/campaigns?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-chart-3/50 bg-chart-3/10 px-4 py-2 text-sm font-medium text-chart-3 hover:bg-chart-3/20 transition-colors">
              Campaigns
            </Link>
            <Link
              href={`/reviews?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition-colors">
              Reviews
            </Link>
          </div>
        )}
      </div>

      <section>
        {insights.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No insights yet for this product. Generate from the{' '}
            <Link
              href={asin ? `/trends?ASIN=${asin}` : '/trends'}
              className="underline text-chart-2 hover:text-chart-2/80">
              trends
            </Link>{' '}
            tab.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {insights.map((insight, index) => (
              <div
                key={`${insight.dimension_id}-${index}`}
                className="rounded-lg border border-border bg-card p-4 glow-red">
                <span className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                  {insight.dimension_name}
                </span>
                <p className="mt-2 text-sm text-foreground">{insight.generated_insight}</p>
                {insight.evidence?.length > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Evidence: {insight.evidence.join('; ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export { Insights };
