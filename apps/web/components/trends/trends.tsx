'use client';

import * as Popover from '@radix-ui/react-popover';
import { Info } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

import type { TChartData, TChartDataPoint } from '@/lib/services/trends';
import { cn } from '@/lib/utils';

type TDimensionCooldown = {
  canGenerate: boolean;
  lastCreatedAt: string | null;
};

type TTrendsProps = {
  reviewAnalysisData: TChartData;
  dimensionCooldowns?: Record<string, TDimensionCooldown>;
  campaignCooldowns?: Record<string, TDimensionCooldown>;
  latestReviewDate?: string | null;
  asin?: string;
  productLine?: string;
  variant?: string;
};

/* Theme chart colors — gold, blue, mint, amber, purple */
const CHART_COLORS = [
  'oklch(0.78 0.16 75)' /* gold */,
  'oklch(0.60 0.14 255)' /* blue */,
  'oklch(0.75 0.18 155)' /* mint */,
  'oklch(0.82 0.14 80)' /* amber */,
  'oklch(0.55 0.12 290)' /* purple */,
  'oklch(0.65 0.24 18)' /* red */,
  'oklch(0.72 0.19 155)' /* green */,
  'oklch(0.60 0.14 255)' /* blue alt */,
  'oklch(0.78 0.16 75)' /* gold alt */
];

const CustomTooltip = ({
  active,
  payload,
  label
}: {
  active?: boolean;
  payload?: { value: number; payload: TChartDataPoint }[];
  label?: string;
}) => {
  if (!active || !payload?.length || payload[0].value == null) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3 shadow-xl max-w-xs">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="mt-1 text-lg font-bold text-foreground">{payload[0].value.toFixed(1)}</p>
      <p className="text-xs text-muted-foreground">
        out of 10 · {point.totalReviews} review{point.totalReviews !== 1 ? 's' : ''}
      </p>
      {point.topEvidence.length > 0 && (
        <div className="mt-2 border-t border-border pt-2">
          <p className="text-[10px] font-mono font-medium text-muted-foreground uppercase tracking-wider mb-1">
            Evidence
          </p>
          <ul className="space-y-1">
            {point.topEvidence.map((e) => (
              <li key={e} className="text-xs italic text-muted-foreground">
                &ldquo;{e}&rdquo;
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const formatCooldownMessage = (lastCreatedAt: string) => {
  const date = new Date(lastCreatedAt);
  const nextAvailable = new Date(date);
  nextAvailable.setDate(nextAvailable.getDate() + 7);
  const daysLeft = Math.ceil((nextAvailable.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
  return daysLeft > 0
    ? `Available in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`
    : 'Available now';
};

/**
 * Prevent generating insights or campaigns if no new reviews since last generation.
 * Compares the most recent review date against the dimension's last generation timestamp.
 * Returns true (has new reviews) if there's no prior generation or no review data yet.
 */
const hasNewReviewsSince = (lastCreatedAt: string | null, latestReviewDate: string | null) => {
  if (!lastCreatedAt || !latestReviewDate) return true;
  return new Date(latestReviewDate) > new Date(lastCreatedAt);
};

const Trends = ({
  reviewAnalysisData,
  dimensionCooldowns = {},
  campaignCooldowns = {},
  latestReviewDate,
  asin,
  productLine,
  variant
}: TTrendsProps) => {
  const [generating, setGenerating] = useState<string | null>(null);
  const [generatingCampaign, setGeneratingCampaign] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dimensions = Object.entries(reviewAnalysisData).filter(([, { data }]) =>
    data.some((d) => d.score != null)
  );

  const handleGenerateCampaign = async (dimensionId: string) => {
    if (!asin) return;
    setGeneratingCampaign(dimensionId);
    setError(null);
    try {
      const res = await fetch('/api/campaigns/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asin, dimensionId })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? 'Failed to generate campaign');
      }
      window.location.href = `/campaigns?ASIN=${asin}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate campaign');
    } finally {
      setGeneratingCampaign(null);
    }
  };

  const handleGenerateInsight = async (dimensionId: string) => {
    if (!asin) return;
    setGenerating(dimensionId);
    try {
      const res = await fetch('/api/insights/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asin, dimensionId })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? 'Failed to generate insight');
      }
      window.location.href = `/insights?ASIN=${asin}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate insight');
      setGenerating(null);
    }
  };

  if (dimensions.length === 0) {
    return (
      <div className="text-muted-foreground text-sm py-8">
        No review analysis data yet for this product.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10 w-full pt-8 px-6 animate-fade-in-up">
      {error && (
        <div className="rounded-lg border border-chart-4/50 bg-chart-4/10 px-4 py-3 text-sm text-chart-4 flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-chart-4 hover:text-chart-4/80 font-medium">
            Dismiss
          </button>
        </div>
      )}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {productLine && variant ? (
            <>
              <span className="text-chart-2">Trends</span> for {productLine} — {variant}
            </>
          ) : (
            <>
              <span className="text-chart-2">Trends</span> over the last 12 months
            </>
          )}
        </h2>
        {asin && (
          <div className="flex items-center gap-2">
            <Link
              href={`/campaigns?ASIN=${asin}`}
              className="inline-flex items-center rounded-lg border border-chart-3/50 bg-chart-3/10 px-4 py-2 text-sm font-medium text-chart-3 hover:bg-chart-3/20 transition-colors">
              Campaigns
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

      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-muted-foreground max-w-3xl">
        <span>
          <span className="font-medium text-foreground">Campaign vs Insight:</span> we suggest{' '}
          <span className="text-chart-3">Generate Campaign</span> when your latest month is strong
          (8+) and flat or improving vs the prior month when that month has data; otherwise we
          suggest <span className="text-chart-4">Generate Insight</span>.
        </span>
        <Popover.Root>
          <Popover.Trigger asChild>
            <button
              type="button"
              className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-md border border-border bg-card p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors align-middle',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background'
              )}
              aria-label="More detail: when we show Campaign vs Insight">
              <Info className="h-4 w-4" aria-hidden />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              className="z-50 w-[min(calc(100vw-2rem),20rem)] rounded-lg border border-border bg-card p-4 text-sm text-foreground shadow-xl focus:outline-none"
              sideOffset={8}
              align="start">
              <p className="font-medium text-foreground">When each button appears</p>
              <p className="mt-2 text-muted-foreground">
                Each chart uses your last 12 months. The{' '}
                <strong className="text-foreground font-medium">latest</strong> month is the
                rightmost point; the <strong className="text-foreground font-medium">prior</strong>{' '}
                month is the one just before it.
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-4 text-muted-foreground">
                <li>
                  <span className="text-chart-3 font-medium">Generate Campaign</span> when the
                  latest month is at least 8/10, and either the prior month has no score (no reviews
                  that month), or your latest score is the same or higher than the prior month.
                </li>
                <li>
                  <span className="text-chart-4 font-medium">Generate Insight</span> in other
                  cases—for example a lower latest score, or a dip vs the prior month when that
                  month has data.
                </li>
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                Generating again for the same dimension may be limited to once every 7 days.
              </p>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>

      {dimensions.map(([dimensionName, { dimensionId, data }], index) => {
        const color = CHART_COLORS[index % CHART_COLORS.length];
        const gradientId = `trend-gradient-${index}`;
        const currentMonthInProgress = data.at(-1)?.score == null;
        const scored = data.filter((d): d is typeof d & { score: number } => d.score != null);
        const momA = scored.at(-1);
        const momB = scored.at(-2);
        const mom =
          momA && momB && momB.score !== 0
            ? ((momA.score - momB.score) / momB.score) * 100
            : null;
        const momLabelA = momA?.name.split(' ')[0] ?? null;
        const momLabelB = momB?.name.split(' ')[0] ?? null;
        const showCampaign =
          momA != null &&
          momA.score >= 8 &&
          (momB == null || momA.score >= momB.score);
        const ChartCard = (
          <div
            key={dimensionName}
            className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-lg transition-all duration-300">
            {/* Subtle gradient overlay */}
            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${color} 0%, transparent 70%)`
              }}
            />
            <div className="relative flex items-start justify-between gap-4 mb-4">
              <div className="min-w-0">
                <h3 className="text-sm font-mono font-medium text-muted-foreground uppercase tracking-wider">
                  {dimensionName}
                </h3>
                {currentMonthInProgress && (
                  <p className="mt-1 text-xs text-muted-foreground">No data yet for the current month</p>
                )}
                {mom != null && momLabelA && momLabelB && (
                  <p
                    className={`mt-1 text-xs font-medium ${
                      mom > 0 ? 'text-chart-3' : mom < 0 ? 'text-chart-4' : 'text-muted-foreground'
                    }`}>
                    {mom > 0 ? '↗' : mom < 0 ? '↘' : '→'} {Math.abs(mom).toFixed(1)}% MoM (
                    {momLabelA} vs {momLabelB})
                  </p>
                )}
              </div>
              {showCampaign
                ? (() => {
                    const cooldown = campaignCooldowns[dimensionName];
                    const onCooldown = cooldown && !cooldown.canGenerate;
                    const noNewReviews = !hasNewReviewsSince(cooldown?.lastCreatedAt ?? null, latestReviewDate ?? null);
                    return (
                      <button
                        type="button"
                        disabled={!!generatingCampaign || !dimensionId || onCooldown || noNewReviews}
                        onClick={() => handleGenerateCampaign(dimensionId)}
                        title={
                          onCooldown && cooldown?.lastCreatedAt
                            ? formatCooldownMessage(cooldown.lastCreatedAt)
                            : noNewReviews
                            ? 'No new reviews since last generation'
                            : undefined
                        }
                        className="shrink-0 rounded-lg border border-chart-3/50 bg-chart-3/10 px-3 py-1.5 text-xs font-medium text-chart-3 hover:bg-chart-3/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {generatingCampaign === dimensionId
                          ? 'Generating…'
                          : onCooldown
                          ? `Generate Campaign (${
                              cooldown?.lastCreatedAt
                                ? formatCooldownMessage(cooldown.lastCreatedAt)
                                : '7d cooldown'
                            })`
                          : noNewReviews
                          ? 'Generate Campaign (No new reviews)'
                          : 'Generate Campaign'}
                      </button>
                    );
                  })()
                : (() => {
                    const cooldown = dimensionCooldowns[dimensionName];
                    const onCooldown = cooldown && !cooldown.canGenerate;
                    const noNewReviews = !hasNewReviewsSince(cooldown?.lastCreatedAt ?? null, latestReviewDate ?? null);
                    return (
                      <button
                        type="button"
                        disabled={!!generating || !dimensionId || onCooldown || noNewReviews}
                        onClick={() => handleGenerateInsight(dimensionId)}
                        title={
                          onCooldown && cooldown?.lastCreatedAt
                            ? formatCooldownMessage(cooldown.lastCreatedAt)
                            : noNewReviews
                            ? 'No new reviews since last generation'
                            : undefined
                        }
                        className="shrink-0 rounded-lg border border-chart-4/50 bg-chart-4/10 px-3 py-1.5 text-xs font-medium text-chart-4 hover:bg-chart-4/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {generating === dimensionId
                          ? 'Generating…'
                          : onCooldown
                          ? `Generate Insight (${
                              cooldown?.lastCreatedAt
                                ? formatCooldownMessage(cooldown.lastCreatedAt)
                                : '7d cooldown'
                            })`
                          : noNewReviews
                          ? 'Generate Insight (No new reviews)'
                          : 'Generate Insight'}
                      </button>
                    );
                  })()}
            </div>
            <div className="relative h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data}
                  margin={{ top: 20, right: 20, left: 0, bottom: 0 }}
                  style={{ filter: 'drop-shadow(0 0 8px oklch(0.78 0.16 75 / 0.15))' }}>
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                      <stop offset="50%" stopColor={color} stopOpacity={0.15} />
                      <stop offset="100%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="var(--border)"
                    opacity={0.4}
                    vertical={false}
                  />
                  <ReferenceLine
                    y={5}
                    stroke="var(--border)"
                    strokeDasharray="6 4"
                    strokeOpacity={0.6}
                  />
                  <XAxis
                    dataKey="name"
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    domain={[0, 10]}
                    stroke="var(--muted-foreground)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickCount={6}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={false} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke={color}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill={`url(#${gradientId})`}
                    connectNulls
                    dot={{ r: 3, fill: color, strokeWidth: 0 }}
                    activeDot={{
                      r: 8,
                      fill: color,
                      stroke: 'var(--background)',
                      strokeWidth: 2
                    }}
                    isAnimationActive
                    animationDuration={800}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
        return <div key={dimensionName}>{ChartCard}</div>;
      })}
    </div>
  );
};

export { Trends };
