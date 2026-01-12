import { ReviewsSummary } from './components/reviews-summary';
import { ReviewsTable } from './components/reviews-table';

type TReviewsProps = {
  product: TProduct;
  reviewsData: TReview[];
  reviewsSummaryData: TReviewSummary | null;
};

const Reviews = ({ product, reviewsData, reviewsSummaryData }: TReviewsProps) => {
  return (
    <div>
      <h2 className="text-2xl font-bold my-4">
        {' '}
        Reviews for {product.product_line} - {product.variant}
      </h2>

      <div className="my-4">
        {reviewsSummaryData && <ReviewsSummary reviewsSummaryData={reviewsSummaryData} />}
      </div>

      <ReviewsTable reviewsData={reviewsData} />
    </div>
  );
};

export { Reviews };
