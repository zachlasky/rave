'use client';

import type { TProductCampaign, TProductInsight } from '@/lib/services/insights';

type TInsightsProps = {
  campaigns: TProductCampaign[];
  insights: TProductInsight[];
};

const Insights = ({ campaigns, insights }: TInsightsProps) => {
  return (
    <div className="flex flex-col gap-12 w-full pt-20">
      <h2 className="text-2xl font-bold">Insights</h2>

      <section>
        <h3 className="text-lg font-semibold mb-4">Marketing Campaigns</h3>
        {campaigns.length === 0 ? (
          <p className="text-muted-foreground text-sm">No marketing campaigns yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {campaigns.map((campaign, index) => (
              <div
                key={`${campaign.dimension_id}-${index}`}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {campaign.dimension_name}
                </span>
                <p className="mt-2 text-sm font-medium">{campaign.generated_ad}</p>
                {campaign.evidence?.length > 0 && (
                  <p className="mt-2 text-xs text-gray-500">
                    Evidence: {campaign.evidence.join('; ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 className="text-lg font-semibold mb-4">Negative Insights</h3>
        {insights.length === 0 ? (
          <p className="text-muted-foreground text-sm">No negative insights yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {insights.map((insight, index) => (
              <div
                key={`${insight.dimension_id}-${index}`}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {insight.dimension_name}
                </span>
                <p className="mt-2 text-sm">{insight.generated_insight}</p>
                {insight.evidence?.length > 0 && (
                  <p className="mt-2 text-xs text-gray-500">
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
