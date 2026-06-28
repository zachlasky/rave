'use client';

import Link from 'next/link';
import { useMemo } from 'react';

import { CampaignsTable } from './components/campaigns-table';
import type { TProductCampaign } from '@/lib/services/campaigns';

type TCampaignsView = 'default' | 'favorites' | 'archived';

type TCampaignsProps = {
  campaigns: TProductCampaign[];
  asin?: string;
  productLine?: string;
  variant?: string;
  view?: TCampaignsView;
};

const Campaigns = ({
  campaigns,
  asin,
  productLine,
  variant,
  view = 'default'
}: TCampaignsProps) => {
  const groupedByDimension = useMemo(() => {
    const groups = new Map<string, TProductCampaign[]>();
    for (const c of campaigns) {
      const dim = c.dimension_name || 'Unknown';
      if (!groups.has(dim)) groups.set(dim, []);
      groups.get(dim)!.push(c);
    }
    return Array.from(groups.entries()).map(([dimension, items]) => ({
      dimension,
      campaigns: items
    }));
  }, [campaigns]);

  return (
    <div className="px-6 py-8 animate-fade-in-up">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {productLine && variant ? (
              <>
                <span className="text-chart-3">
                  {view === 'favorites'
                    ? 'Favorited Campaigns'
                    : view === 'archived'
                      ? 'Archived Campaigns'
                      : 'Campaigns'}
                </span>{' '}
                for {productLine} — {variant}
              </>
            ) : (
              <span className="text-chart-3">
                {view === 'favorites'
                  ? 'Favorited Campaigns'
                  : view === 'archived'
                    ? 'Archived Campaigns'
                    : 'Campaigns'}
              </span>
            )}
          </h2>
          {asin && (
            <nav className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              {view !== 'default' && (
                <Link
                  href={`/campaigns?ASIN=${asin}`}
                  className="hover:text-foreground transition-colors">
                  Campaigns
                </Link>
              )}
              {(view === 'favorites' || view === 'archived') && <span>·</span>}
              {view !== 'favorites' && (
                <Link
                  href={`/campaigns/favorites?ASIN=${asin}`}
                  className="hover:text-foreground transition-colors">
                  Favorites
                </Link>
              )}
              {view === 'default' && <span>·</span>}
              {view !== 'archived' && (
                <Link
                  href={`/campaigns/archived?ASIN=${asin}`}
                  className="hover:text-foreground transition-colors">
                  Archived
                </Link>
              )}
            </nav>
          )}
        </div>
        {asin && (
          <div className="flex items-center gap-2">
            <Link
              href={`/trends?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-chart-2/50 bg-chart-2/10 px-4 py-2 text-sm font-medium text-chart-2 hover:bg-chart-2/20 transition-colors">
              Trends
            </Link>
            <Link
              href={`/insights?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-chart-4/50 bg-chart-4/10 px-4 py-2 text-sm font-medium text-chart-4 hover:bg-chart-4/20 transition-colors">
              Insights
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
        {campaigns.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {view === 'favorites' && (
              <>
                No favorited campaigns yet. Favorite campaigns from the{' '}
                <Link
                  href={asin ? `/campaigns?ASIN=${asin}` : '/campaigns'}
                  className="underline text-chart-3 hover:text-chart-3/80">
                  main campaigns
                </Link>{' '}
                view.
              </>
            )}
            {view === 'archived' && (
              <>
                No archived campaigns. Archive campaigns from the{' '}
                <Link
                  href={asin ? `/campaigns?ASIN=${asin}` : '/campaigns'}
                  className="underline text-chart-3 hover:text-chart-3/80">
                  main campaigns
                </Link>{' '}
                or favorites view.
              </>
            )}
            {view === 'default' && (
              <>
                No campaigns yet for this product. Generate from the{' '}
                <Link
                  href={asin ? `/trends?ASIN=${asin}` : '/trends'}
                  className="underline text-chart-2 hover:text-chart-2/80">
                  trends
                </Link>{' '}
                tab.
              </>
            )}
          </p>
        ) : (
          groupedByDimension.map(({ dimension, campaigns: dimensionCampaigns }) => (
            <div key={dimension}>
              <h3 className="font-display text-lg font-semibold text-chart-3 mb-3">{dimension}</h3>
              <CampaignsTable data={dimensionCampaigns} view={view} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export { Campaigns };
