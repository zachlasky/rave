import { normalizeReviewDate } from '../utils';

const mapReviewAnalysisData = (
  reviewAnalysisData: { dimensions: string; review_date: string }[]
): Record<string, { name: string; score: number | null }[]> => {
  const normalizedData = reviewAnalysisData.map((reviewAnalysis) => ({
    dimensions: JSON.parse(reviewAnalysis.dimensions) as { name: string; score: number }[],
    review_date: normalizeReviewDate(reviewAnalysis.review_date)
  }));

  const allDimensionNames = [
    ...new Set(normalizedData.flatMap((ra) => ra.dimensions.map((d) => d.name)))
  ].sort();

  const byDimension: Record<string, { name: string; score: number | null }[]> = {};
  allDimensionNames.forEach((name) => {
    byDimension[name] = [];
  });

  normalizedData.forEach((reviewAnalysis) => {
    const scoreByDimension = Object.fromEntries(
      reviewAnalysis.dimensions.map((d) => [d.name, d.score ?? null])
    );
    allDimensionNames.forEach((dimensionName) => {
      byDimension[dimensionName].push({
        name: reviewAnalysis.review_date,
        score: scoreByDimension[dimensionName] ?? null
      });
    });
  });

  return byDimension;
};

export { mapReviewAnalysisData };
