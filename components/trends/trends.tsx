'use client';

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

import type { TChartData } from '@/lib/services/trends';

type TDimensionCooldown = {
  canGenerate: boolean;
  lastCreatedAt: string | null;
};

type TTrendsProps = {
  reviewAnalysisData: TChartData;
  dimensionCooldowns?: Record<string, TDimensionCooldown>;
  campaignCooldowns?: Record<string, TDimensionCooldown>;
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
  payload?: { value: number }[];
  label?: string;
}) => {
  if (!active || !payload?.length || payload[0].value == null) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3 shadow-xl">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="mt-1 text-lg font-bold text-foreground">{payload[0].value.toFixed(1)}</p>
      <p className="text-xs text-muted-foreground">out of 10</p>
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

const Trends = ({
  reviewAnalysisData,
  dimensionCooldowns = {},
  campaignCooldowns = {},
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

      {dimensions.map(([dimensionName, { dimensionId, data }], index) => {
        const color = CHART_COLORS[index % CHART_COLORS.length];
        const gradientId = `trend-gradient-${index}`;
        const lastMonthScore = data.at(-1)?.score ?? null;
        const prevMonthScore = data.at(-2)?.score ?? null;
        const mom =
          lastMonthScore != null && prevMonthScore != null && prevMonthScore !== 0
            ? ((lastMonthScore - prevMonthScore) / prevMonthScore) * 100
            : null;
        // Campaign CTA: score >= 8 for the newest month in the 12-month series. If the prior month has no reviews
        // (null score), that is ok; otherwise require an uptrend or equal trend vs that month (last point >= previous point).
        const showCampaign =
          lastMonthScore != null &&
          lastMonthScore >= 8 &&
          (prevMonthScore == null || lastMonthScore >= prevMonthScore);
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
                {mom != null && (
                  <p
                    className={`mt-1 text-xs font-medium ${
                      mom > 0 ? 'text-chart-3' : mom < 0 ? 'text-chart-4' : 'text-muted-foreground'
                    }`}>
                    {mom > 0 ? '↗' : mom < 0 ? '↘' : '→'} {Math.abs(mom).toFixed(1)}% MoM
                  </p>
                )}
              </div>
              {showCampaign
                ? (() => {
                    const cooldown = campaignCooldowns[dimensionName];
                    const onCooldown = cooldown && !cooldown.canGenerate;
                    return (
                      <button
                        type="button"
                        disabled={!!generatingCampaign || !dimensionId || onCooldown}
                        onClick={() => handleGenerateCampaign(dimensionId)}
                        title={
                          onCooldown && cooldown?.lastCreatedAt
                            ? formatCooldownMessage(cooldown.lastCreatedAt)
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
                          : 'Generate Campaign'}
                      </button>
                    );
                  })()
                : (() => {
                    const cooldown = dimensionCooldowns[dimensionName];
                    const onCooldown = cooldown && !cooldown.canGenerate;
                    return (
                      <button
                        type="button"
                        disabled={!!generating || !dimensionId || onCooldown}
                        onClick={() => handleGenerateInsight(dimensionId)}
                        title={
                          onCooldown && cooldown?.lastCreatedAt
                            ? formatCooldownMessage(cooldown.lastCreatedAt)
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
