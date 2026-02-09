'use client';

type TTrendsProps = {
  reviewAnalysisData: TReviewAnalysis[];
};

const Trends = ({ reviewAnalysisData }: TTrendsProps) => {
  console.log('reviewAnalysisData', reviewAnalysisData);

  return <div>Trends</div>;
};

export { Trends };
