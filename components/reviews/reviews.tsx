import { ReviewsSummary } from './components/reviews-summary';
import { ReviewsTable } from './components/reviews-table';

type TReviewsProps = {
  reviewsData: TReview[];
  reviewsSummaryData: TReviewSummary | null;
};

const Reviews = ({ reviewsData, reviewsSummaryData }: TReviewsProps) => {
  return (
    <div>
      <div className="my-4">
        {reviewsSummaryData && <ReviewsSummary reviewsSummaryData={reviewsSummaryData} />}
      </div>

      <ReviewsTable reviewsData={reviewsData} />
    </div>
  );
};

export { Reviews };
