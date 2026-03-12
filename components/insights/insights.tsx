'use client';

import type { TProductCampaign, TProductInsight } from '@/lib/services/insights';

type TInsightsProps = {
  campaigns: TProductCampaign[];
  insights: TProductInsight[];
};

const Insights = ({ campaigns, insights }: TInsightsProps) => {
  return (
    <div className="flex flex-col gap-12 w-full pt-8 px-6 animate-fade-in-up">
      <h2 className="font-display text-2xl font-bold text-foreground">Insights</h2>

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
