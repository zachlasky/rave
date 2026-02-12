const ALL_DIMENSIONS = [
  { id: '7021d1f3-b3af-4cbc-bf31-dbce7c71f458', name: 'Value for Money' },
  { id: '08b56c79-e70b-45e0-a6dd-ba2e3780534c', name: 'Texture' },
  { id: 'feecbfbc-32fa-4034-a93a-298efcaf0f4c', name: 'Absorption' },
  { id: '500d4812-8294-4d8f-97cf-966e6b3a920a', name: 'Scent' },
  { id: '9643d429-000c-47c5-8be9-9985d2ea7105', name: 'Packaging' },
  { id: '30d645b1-b5bd-4250-b7f2-89f258547207', name: 'Effectiveness' }
];

type DimensionPayload = {
  id: string;
  name: string;
  score: number;
  reasons: string[];
  evidence: string[];
  confidence: number;
};

const OTHER_DIMENSION_PAYLOADS: Omit<DimensionPayload, 'name'>[] = [
  {
    id: '08b56c79-e70b-45e0-a6dd-ba2e3780534c',
    score: 8,
    reasons: ['smooth glide'],
    evidence: ['non-greasy'],
    confidence: 0.75
  },
  {
    id: 'feecbfbc-32fa-4034-a93a-298efcaf0f4c',
    score: 9,
    reasons: ['absorbs well'],
    evidence: ['no residue'],
    confidence: 0.9
  },
  {
    id: '500d4812-8294-4d8f-97cf-966e6b3a920a',
    score: 7,
    reasons: ['pleasant'],
    evidence: ['natural oils'],
    confidence: 0.8
  },
  {
    id: '9643d429-000c-47c5-8be9-9985d2ea7105',
    score: 8,
    reasons: ['pump bottle'],
    evidence: ['easy application'],
    confidence: 0.8
  },
  {
    id: '30d645b1-b5bd-4250-b7f2-89f258547207',
    score: 9,
    reasons: ['effective'],
    evidence: ['post-workout recovery'],
    confidence: 0.9
  }
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

function formatReviewDate(date: Date, useReviewedPrefix: boolean): string {
  const month = MONTH_NAMES[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  const base = `${month} ${day}, ${year}`;
  return useReviewedPrefix ? `Reviewed in the United States on ${base}` : base;
}

/** Simple deterministic "hash" so score variance varies by date, not by index. */
function dateSeed(date: Date): number {
  return date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
}

function generateRawReviewAnalysisData(
  count: number
): { review_date: string; dimensions: string }[] {
  const start = new Date(2025, 0, 1);
  const end = new Date(2025, 11, 30);
  const result: { review_date: string; dimensions: string }[] = [];

  for (let i = 0; i < count; i++) {
    const dayOffset = (i / count) * (end.getTime() - start.getTime());
    const date = new Date(start.getTime() + dayOffset);
    const useReviewedPrefix = i % 3 === 0;
    const review_date = formatReviewDate(date, useReviewedPrefix);

    const monthProgress = (date.getTime() - start.getTime()) / (end.getTime() - start.getTime());
    const trend = Math.floor(monthProgress * 2.5);
    const noise = dateSeed(date) % 2;
    const valueForMoneyScore = 5 + Math.min(2, trend + noise);
    const valueForMoney: DimensionPayload = {
      id: ALL_DIMENSIONS[0].id,
      name: 'Value for Money',
      score: valueForMoneyScore,
      reasons: ['fair price'],
      evidence: ['excellent value'],
      confidence: 0.8
    };

    const otherIndex = i % OTHER_DIMENSION_PAYLOADS.length;
    const other = OTHER_DIMENSION_PAYLOADS[otherIndex];
    const otherScoreDelta = (dateSeed(date) % 3) - 1;
    const otherScore = Math.max(1, Math.min(10, other.score + otherScoreDelta));
    const otherDimension: DimensionPayload = {
      ...other,
      name: ALL_DIMENSIONS[otherIndex + 1].name,
      score: otherScore
    };

    const dimensions = JSON.stringify([valueForMoney, otherDimension]);
    result.push({ review_date, dimensions });
  }

  return result;
}

function expandToAllDimensions(
  raw: { review_date: string; dimensions: string }[]
): { review_date: string; dimensions: string }[] {
  return raw.map((item) => {
    const parsed = JSON.parse(item.dimensions) as DimensionPayload[];
    const byName = Object.fromEntries(parsed.map((d) => [d.name, d]));
    const dimensions = ALL_DIMENSIONS.map((dim) => {
      const found = byName[dim.name];
      if (found) return found;
      return {
        id: dim.id,
        name: dim.name,
        score: null,
        reasons: [],
        evidence: [],
        confidence: null
      };
    });
    return {
      review_date: item.review_date,
      dimensions: JSON.stringify(dimensions)
    };
  });
}

const reviewAnalysisData = expandToAllDimensions(generateRawReviewAnalysisData(1000));

export { reviewAnalysisData };
