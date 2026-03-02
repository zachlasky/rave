'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

type TTrendsProps = {
  reviewAnalysisData: Record<string, { name: string; score: number | null }[]>;
};

const CHART_COLORS = [
  '#8884d8',
  '#82ca9d',
  '#ffc658',
  '#ff7c7c',
  '#8dd1e1',
  '#a4de6c',
  '#d0ed57',
  '#83a6ed',
  '#ffb347'
];

const Trends = ({ reviewAnalysisData }: TTrendsProps) => {
  const dimensions = Object.entries(reviewAnalysisData).filter(([, data]) =>
    data.some((d) => d.score != null)
  );

  if (dimensions.length === 0) {
    return (
      <div className="text-muted-foreground text-sm py-8">
        No review analysis data yet for this product.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full pt-20">
      <h2 className="text-2xl font-bold">Trends over the last 12 months</h2>

      {dimensions.map(([dimensionName, dimensionData], index) => {
        const color = CHART_COLORS[index % CHART_COLORS.length];
        return (
          <div key={dimensionName} className="h-[300px] w-full mt-10">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">{dimensionName}</h3>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dimensionData}
                margin={{
                  top: 10,
                  right: 30,
                  left: 0,
                  bottom: 0
                }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke={color}
                  fill={color}
                  connectNulls
                  dot={{ r: 4, fill: color }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );
      })}
    </div>
  );
};

export { Trends };
