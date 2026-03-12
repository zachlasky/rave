'use client';

import type { TProductInsight } from '@/lib/services/insights';

type TInsightsTableProps = {
  data: TProductInsight[];
};

const InsightsTable = ({ data }: TInsightsTableProps) => {
  if (data.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted/50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Insight
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Evidence
              </th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
            {data.map((insight, index) => (
              <tr key={`${insight.dimension_id}-${index}`} className="hover:bg-accent/50 transition-colors">
                <td className="px-6 py-4 text-sm text-foreground">
                  {insight.generated_insight}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {insight.evidence?.length ? insight.evidence.join('; ') : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export { InsightsTable };
