'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { TProductInsight } from '@/lib/services/insights';

import { InsightRichText } from './insight-rich-text';

type TInsightsView = 'default' | 'favorites' | 'archived';

type TInsightsTableProps = {
  data: TProductInsight[];
  view?: TInsightsView;
};

/** Removes one pair of outer straight or curly quotes so UI can render quotes consistently. */
const stripOuterQuotes = (s: string): string => {
  let t = s.trim();
  if (t.length < 2) return t;
  const first = t[0];
  const last = t[t.length - 1];
  const straight = first === '"' && last === '"';
  const curly = first === '\u201c' && last === '\u201d';
  if (straight || curly) t = t.slice(1, -1);
  return t;
};

const InsightsTable = ({ data, view = 'default' }: TInsightsTableProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleFavorite = async (insight: TProductInsight) => {
    if (!insight.id) return;
    setLoading(insight.id);
    try {
      const res = await fetch('/api/insights/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ insightId: insight.id })
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  const handleArchive = async (insight: TProductInsight) => {
    if (!insight.id) return;
    setLoading(insight.id);
    try {
      const endpoint = insight.archived_by ? '/api/insights/unarchive' : '/api/insights/archive';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ insightId: insight.id })
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  const formatCreated = (createdAt: string | null) => {
    if (!createdAt) return '—';
    try {
      return new Date(createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return '—';
    }
  };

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
                Action
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Evidence
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Created
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-right text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
            {data.map((insight, index) => (
              <tr
                key={`${insight.dimension_id}-${index}`}
                className="hover:bg-accent/50 transition-colors">
                <td className="px-6 py-4 align-top text-sm text-foreground">
                  <InsightRichText content={insight.generated_insight} />
                </td>
                <td className="px-6 py-4 align-top text-sm text-muted-foreground">
                  <InsightRichText content={insight.generated_action ?? ''} />
                </td>
                <td className="px-6 py-4 align-top text-sm text-muted-foreground">
                  {insight.evidence?.length ? (
                    <ul className="list-disc space-y-1.5 pl-4">
                      {insight.evidence.map((quote, i) => (
                        <li key={i} className="leading-relaxed">
                          <span className="text-muted-foreground" aria-hidden="true">
                            &ldquo;
                          </span>
                          {stripOuterQuotes(quote)}
                          <span className="text-muted-foreground" aria-hidden="true">
                            &rdquo;
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-6 py-4 align-top text-sm text-muted-foreground whitespace-nowrap">
                  {formatCreated(insight.created_at)}
                </td>
                <td className="px-6 py-4 align-top whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      disabled={!insight.id || loading === insight.id}
                      onClick={() => handleFavorite(insight)}
                      className={`inline-flex items-center rounded border px-2 py-1 text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                        insight.saved_by
                          ? 'border-primary bg-primary/20 text-primary'
                          : 'border-primary/50 bg-primary/10 text-primary hover:bg-primary/20'
                      }`}>
                      {insight.saved_by ? 'Unfavorite' : 'Favorite'}
                    </button>
                    <button
                      type="button"
                      disabled={!insight.id || loading === insight.id}
                      onClick={() => handleArchive(insight)}
                      className="inline-flex items-center rounded border border-muted-foreground/50 bg-muted px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      {insight.archived_by ? 'Unarchive' : 'Archive'}
                    </button>
                  </div>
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
