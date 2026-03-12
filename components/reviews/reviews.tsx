import Link from 'next/link';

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
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">
          <span className="text-primary">Reviews</span> for {product.product_line} — {product.variant}
        </h2>
        <div className="flex items-center gap-2">
          <Link
            href={`/trends?ASIN=${product.asin}`}
            className="inline-flex items-center rounded-lg border border-chart-2/50 bg-chart-2/10 px-4 py-2 text-sm font-medium text-chart-2 hover:bg-chart-2/20 transition-colors">
            View Trends
          </Link>
          <Link
            href={`/marketing-campaigns?ASIN=${product.asin}`}
            className="inline-flex items-center rounded-lg border border-chart-3/50 bg-chart-3/10 px-4 py-2 text-sm font-medium text-chart-3 hover:bg-chart-3/20 transition-colors">
            View Marketing Campaigns
          </Link>
          <Link
            href={`/insights?ASIN=${product.asin}`}
            className="inline-flex items-center rounded-lg border border-chart-4/50 bg-chart-4/10 px-4 py-2 text-sm font-medium text-chart-4 hover:bg-chart-4/20 transition-colors">
            View Insights
          </Link>
        </div>
      </div>

      <div className="mb-6">
        {reviewsSummaryData && <ReviewsSummary reviewsSummaryData={reviewsSummaryData} />}
      </div>

      <ReviewsTable reviewsData={reviewsData} asin={product.asin} />
    </div>
  );
};

export { Reviews };
