'use client';

import Link from 'next/link';

import type { TProductCampaign, TProductInsight } from '@/lib/services/insights';

type TInsightsProps = {
  campaigns: TProductCampaign[];
  insights: TProductInsight[];
  asin?: string;
  productLine?: string;
  variant?: string;
};

const Insights = ({ campaigns, insights, asin, productLine, variant }: TInsightsProps) => {
  return (
    <div className="flex flex-col gap-12 w-full pt-8 px-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {productLine && variant ? (
            <>
              <span className="text-chart-5">Insights</span> for {productLine} — {variant}
            </>
          ) : (
            <span className="text-chart-5">Insights</span>
          )}
        </h2>
        {asin && (
          <Link
            href={`/reviews?ASIN=${asin}`}
            className="inline-flex items-center rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition-colors">
            View Reviews
          </Link>
        )}
      </div>

      <section>
        <h3 className="text-lg font-semibold mb-4 text-foreground">Marketing Campaigns</h3>
        {campaigns.length === 0 ? (
          <p className="text-muted-foreground text-sm">No marketing campaigns yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {campaigns.map((campaign, index) => (
              <div
                key={`${campaign.dimension_id}-${index}`}
                className="rounded-lg border border-border bg-card p-4 glow-gold">
                <span className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                  {campaign.dimension_name}
                </span>
                <p className="mt-2 text-sm font-medium text-foreground">{campaign.generated_ad}</p>
                {campaign.evidence?.length > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Evidence: {campaign.evidence.join('; ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 className="text-lg font-semibold mb-4 text-foreground">Negative Insights</h3>
        {insights.length === 0 ? (
          <p className="text-muted-foreground text-sm">No negative insights yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {insights.map((insight, index) => (
              <div
                key={`${insight.dimension_id}-${index}`}
                className="rounded-lg border border-border bg-card p-4">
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
