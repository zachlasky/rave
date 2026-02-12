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

const monthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
];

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

const getDataForDimension = (
  dimensionData: { name: string; score: number | null }[]
): { name: string; score: number | null }[] => {
  const byMonth = new Map<string, { sum: number; count: number }>();

  dimensionData.forEach(({ name, score }) => {
    if (score == null) return;
    const date = new Date(name);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const existing = byMonth.get(key);
    if (existing) {
      existing.sum += score;
      existing.count += 1;
    } else {
      byMonth.set(key, { sum: score, count: 1 });
    }
  });

  const years = Array.from(new Set(dimensionData.map(({ name }) => new Date(name).getFullYear())));
  const minYear = years.length ? Math.min(...years) : new Date().getFullYear();
  const maxYear = years.length ? Math.max(...years) : new Date().getFullYear();

  const result: { name: string; score: number | null }[] = [];
  for (let year = minYear; year <= maxYear; year++) {
    for (let month = 1; month <= 12; month++) {
      const key = `${year}-${String(month).padStart(2, '0')}`;
      const data = byMonth.get(key);
      result.push({
        name: `${monthNames[month - 1]} ${year}`,
        score: data ? Math.round((data.sum / data.count) * 10) / 10 : null
      });
    }
  }
  return result;
};

const Trends = ({ reviewAnalysisData }: TTrendsProps) => {
  const dimensions = Object.entries(reviewAnalysisData);

  return (
    <div className="flex flex-col gap-8 w-full">
      {dimensions.map(([dimensionName, dimensionData], index) => {
        const color = CHART_COLORS[index % CHART_COLORS.length];
        return (
          <div key={dimensionName} className="h-[300px] w-full mt-10">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">{dimensionName}</h3>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={getDataForDimension(dimensionData)}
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
                <Area type="monotone" dataKey="score" stroke={color} fill={color} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );
      })}
    </div>
  );
};

export { Trends };
