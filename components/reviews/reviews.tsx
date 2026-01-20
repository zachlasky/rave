import { ReviewsAnalysis } from './components/reviews-analysis';
import { ReviewsSummary } from './components/reviews-summary';
import { ReviewsTable } from './components/reviews-table';

type TReviewsProps = {
  product: TProduct;
  reviewsAnalysis: string;
  reviewsData: TReview[];
  reviewsSummaryData: TReviewSummary | null;
};

const Reviews = ({ product, reviewsData, reviewsSummaryData, reviewsAnalysis }: TReviewsProps) => {
  return (
    <div>
      <h2 className="text-2xl font-bold my-4">
        {' '}
        REVIEWS for {product.product_line} - {product.variant}
      </h2>

      <div className="my-4">
        <ReviewsAnalysis reviewsAnalysis={reviewsAnalysis} />
      </div>

      <div className="my-4">
        {reviewsSummaryData && <ReviewsSummary reviewsSummaryData={reviewsSummaryData} />}
      </div>

      <ReviewsTable reviewsData={reviewsData} />
    </div>
  );
};

export { Reviews };
