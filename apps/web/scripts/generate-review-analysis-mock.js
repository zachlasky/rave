const fs = require('fs');
const path = require('path');

// Value for Money dimension (included in every entry); score varied per entry
const VALUE_FOR_MONEY =
  '{"id": "7021d1f3-b3af-4cbc-bf31-dbce7c71f458", "name": "Value for Money", "score": %SCORE%, "reasons": ["fair price"], "evidence": ["excellent value"], "confidence": 0.8}';

// Other dimensions to pair with Value for Money - rotate for variety
const OTHER_DIMENSIONS = [
  '{"id": "30d645b1-b5bd-4250-b7f2-89f258547207", "name": "Effectiveness", "score": 9, "reasons": ["effective"], "evidence": ["post-workout recovery"], "confidence": 0.9}',
  '{"id": "08b56c79-e70b-45e0-a6dd-ba2e3780534c", "name": "Texture", "score": 8, "reasons": ["smooth glide"], "evidence": ["non-greasy"], "confidence": 0.75}',
  '{"id": "500d4812-8294-4d8f-97cf-966e6b3a920a", "name": "Scent", "score": 7, "reasons": ["pleasant"], "evidence": ["natural oils"], "confidence": 0.8}',
  '{"id": "9643d429-000c-47c5-8be9-9985d2ea7105", "name": "Packaging", "score": 8, "reasons": ["pump bottle"], "evidence": ["easy application"], "confidence": 0.8}',
  '{"id": "feecbfbc-32fa-4034-a93a-298efcaf0f4c", "name": "Absorption", "score": 9, "reasons": ["absorbs well"], "evidence": ["no residue"], "confidence": 0.9}'
];

const MONTHS = [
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

// Base score per month (0-11 = Jan-Dec) to create clear variance between months. Range ~4.5-8.5.
const MONTHLY_BASE_SCORES = [5, 5.5, 6.5, 7.5, 8, 7, 6, 6.5, 7, 7.5, 6.5, 5.5];

function formatReviewDate(d) {
  // Mix of formats: "Month DD, YYYY" and "Reviewed in the United States on Month DD, YYYY"
  if (Math.random() < 0.3) {
    return `Reviewed in the United States on ${
      MONTHS[d.getMonth()]
    } ${d.getDate()}, ${d.getFullYear()}`;
  }
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function scoreForMonth(monthIndex, entryIndex) {
  const base = MONTHLY_BASE_SCORES[monthIndex];
  // Within-month variance: ±1.5, use entry index as seed for reproducibility
  const variance = ((entryIndex % 7) - 3) * 0.5;
  const score = Math.round(base + variance);
  return Math.min(9, Math.max(5, score));
}

const start = new Date('2025-01-01');
const end = new Date('2025-12-31');
const count = 1000;
const entries = [];

for (let i = 0; i < count; i++) {
  const date = randomDate(start, end);
  const monthIndex = date.getMonth();
  const valueForMoneyScore = scoreForMonth(monthIndex, i);
  const valueForMoney = VALUE_FOR_MONEY.replace('%SCORE%', String(valueForMoneyScore));
  const other = OTHER_DIMENSIONS[i % OTHER_DIMENSIONS.length];
  const dimensions = `[${valueForMoney}, ${other}]`;
  entries.push({
    review_date: formatReviewDate(date),
    dimensions
  });
}

// Sort by date for consistency
entries.sort((a, b) => {
  const parse = (s) => {
    const m = s.match(/(?:on )?(\w+) (\d+), (\d+)/);
    if (!m) return 0;
    const month = MONTHS.indexOf(m[1]);
    return new Date(parseInt(m[3], 10), month, parseInt(m[2], 10)).getTime();
  };
  return parse(a.review_date) - parse(b.review_date);
});

const out = `const reviewAnalysisData = ${JSON.stringify(entries, null, 2)};

export { reviewAnalysisData };
`;

fs.writeFileSync(path.join(__dirname, '../mocks/review-analysis.ts'), out, 'utf8');
console.log(`Wrote ${count} entries to mocks/review-analysis.ts`);
