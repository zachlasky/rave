type TReviewsAnalysisProps = {
  reviewsAnalysis: string;
};

const ReviewsAnalysis = async ({ reviewsAnalysis }: TReviewsAnalysisProps) => {
  return <p>{reviewsAnalysis}</p>;
};

export { ReviewsAnalysis };
