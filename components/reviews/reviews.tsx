import { ReviewsSummary } from './components/reviews-summary';
import { ReviewsTable } from './components/reviews-table';

type TReviewsProps = {
  product: TProduct;
  reviewsData: TReview[];
  reviewsSummaryData: TReviewSummary | null;
};

const Reviews = ({ product, reviewsData, reviewsSummaryData }: TReviewsProps) => {
  return (
    <div className="px-6 py-8 animate-fade-in-up">
      <h2 className="font-display text-2xl font-bold text-foreground mb-6">
        Reviews for {product.product_line} — {product.variant}
      </h2>

      <div className="mb-6">
        {reviewsSummaryData && <ReviewsSummary reviewsSummaryData={reviewsSummaryData} />}
      </div>

      <ReviewsTable reviewsData={reviewsData} />
    </div>
  );
};

export { Reviews };
