'use client';

import Link from 'next/link';

import type { TProductCampaign } from '@/lib/services/insights';

type TMarketingCampaignsProps = {
  campaigns: TProductCampaign[];
  asin?: string;
  productLine?: string;
  variant?: string;
};

const MarketingCampaigns = ({
  campaigns,
  asin,
  productLine,
  variant
}: TMarketingCampaignsProps) => {
  return (
    <div className="flex flex-col gap-12 w-full pt-8 px-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {productLine && variant ? (
            <>
              <span className="text-chart-3">Marketing Campaigns</span> for {productLine} —{' '}
              {variant}
            </>
          ) : (
            <span className="text-chart-3">Marketing Campaigns</span>
          )}
        </h2>
        {asin && (
          <div className="flex items-center gap-2">
            <Link
              href={`/trends?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-chart-2/50 bg-chart-2/10 px-4 py-2 text-sm font-medium text-chart-2 hover:bg-chart-2/20 transition-colors">
              View Trends
            </Link>
            <Link
              href={`/insights?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-chart-4/50 bg-chart-4/10 px-4 py-2 text-sm font-medium text-chart-4 hover:bg-chart-4/20 transition-colors">
              View Insights
            </Link>
            <Link
              href={`/reviews?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition-colors">
              View Reviews
            </Link>
          </div>
        )}
      </div>

      <section>
        {campaigns.length === 0 ? (
          <p className="text-muted-foreground text-sm">No marketing campaigns yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {campaigns.map((campaign, index) => (
              <div
                key={`${campaign.dimension_id}-${index}`}
                className="rounded-lg border border-border bg-card p-4 glow-green">
                <span className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                  {campaign.dimension_name}
                </span>
                <p className="mt-2 text-sm font-medium text-foreground">
                  {campaign.generated_ad}
                </p>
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
    </div>
  );
};

export { MarketingCampaigns };
