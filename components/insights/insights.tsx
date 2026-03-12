'use client';

import Link from 'next/link';
import { useMemo } from 'react';

import { InsightsTable } from './components/insights-table';
import type { TProductInsight } from '@/lib/services/insights';

type TInsightsProps = {
  insights: TProductInsight[];
  asin?: string;
  productLine?: string;
  variant?: string;
};

const Insights = ({ insights, asin, productLine, variant }: TInsightsProps) => {
  const groupedByDimension = useMemo(() => {
    const groups = new Map<string, TProductInsight[]>();
    for (const i of insights) {
      const dim = i.dimension_name || 'Unknown';
      if (!groups.has(dim)) groups.set(dim, []);
      groups.get(dim)!.push(i);
    }
    return Array.from(groups.entries()).map(([dimension, items]) => ({
      dimension,
      insights: items
    }));
  }, [insights]);

  return (
    <div className="px-6 py-8 animate-fade-in-up">
      <div className="mb-6 flex items-center justify-between">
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

      <div className="flex flex-col gap-8">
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
          groupedByDimension.map(({ dimension, insights: dimensionInsights }) => (
            <div key={dimension}>
              <h3 className="font-display text-lg font-semibold text-chart-4 mb-3">{dimension}</h3>
              <InsightsTable data={dimensionInsights} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export { Insights };
