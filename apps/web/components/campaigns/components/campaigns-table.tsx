'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import type { TProductCampaign } from '@/lib/services/campaigns';

type TCampaignsView = 'default' | 'favorites' | 'archived';

type TCampaignsTableProps = {
  data: TProductCampaign[];
  view?: TCampaignsView;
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

const CampaignsTable = ({ data, view = 'default' }: TCampaignsTableProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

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

  const handleFavorite = async (campaign: TProductCampaign) => {
    if (!campaign.id) return;
    setLoading(campaign.id);
    try {
      const res = await fetch('/api/campaigns/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: campaign.id })
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  const handleArchive = async (campaign: TProductCampaign) => {
    if (!campaign.id) return;
    setLoading(campaign.id);
    try {
      const endpoint = campaign.archived_by ? '/api/campaigns/unarchive' : '/api/campaigns/archive';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: campaign.id })
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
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
                Campaign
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
            {data.map((campaign, index) => (
              <tr
                key={`${campaign.dimension_id}-${index}`}
                className="hover:bg-accent/50 transition-colors">
                <td className="px-6 py-4 align-top text-sm text-foreground whitespace-pre-wrap">
                  {campaign.generated_campaign}
                </td>
                <td className="px-6 py-4 align-top text-sm text-muted-foreground">
                  {campaign.evidence?.length ? (
                    <ul className="list-disc space-y-1.5 pl-4">
                      {campaign.evidence.map((quote, i) => (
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
                  {formatCreated(campaign.created_at)}
                </td>
                <td className="px-6 py-4 align-top whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      disabled={!campaign.id || loading === campaign.id}
                      onClick={() => handleFavorite(campaign)}
                      className={`inline-flex items-center rounded border px-2 py-1 text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                        campaign.saved_by
                          ? 'border-primary bg-primary/20 text-primary'
                          : 'border-primary/50 bg-primary/10 text-primary hover:bg-primary/20'
                      }`}>
                      {campaign.saved_by ? 'Unfavorite' : 'Favorite'}
                    </button>
                    <button
                      type="button"
                      disabled={!campaign.id || loading === campaign.id}
                      onClick={() => handleArchive(campaign)}
                      className="inline-flex items-center rounded border border-muted-foreground/50 bg-muted px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      {campaign.archived_by ? 'Unarchive' : 'Archive'}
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

export { CampaignsTable };
