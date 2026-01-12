type TReviewsSummaryProps = {
  reviewsSummaryData: TReviewSummary;
};

const ReviewsSummary = ({ reviewsSummaryData }: TReviewsSummaryProps) => {
  return (
    <div>
      <p>Total Ratings: {reviewsSummaryData.count_ratings}</p>
      <p>Total Reviews: {reviewsSummaryData.count_reviews}</p>
      <p>Five Star: {reviewsSummaryData.five_star_percentage}</p>
      <p>Four Star: {reviewsSummaryData.four_star_percentage}</p>
      <p>Three Star: {reviewsSummaryData.three_star_percentage}</p>
      <p>Two Star: {reviewsSummaryData.two_star_percentage}</p>
      <p>One Star: {reviewsSummaryData.one_star_percentage}</p>
    </div>
  );
};

export { ReviewsSummary };
