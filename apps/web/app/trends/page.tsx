import { notFound } from 'next/navigation';

import { ProductSelector } from '@/components/product-selector';
import { Trends } from '@/components/trends/trends';
import { getCampaignDimensionCooldowns } from '@/lib/services/campaigns';
import { getDimensionCooldowns } from '@/lib/services/insights';
import { checkProductExistsInDb } from '@/lib/services/reviews';
import {
  getCategoryFromDb,
  getChartDataFromReviewAnalysis,
  getReviewAnalysisFromDb
} from '@/lib/services/trends';

type TPageProps = {
  searchParams: Promise<{ ASIN?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN?.trim()) {
    return (
      <ProductSelector
        title="Select a product to view trends"
        basePath="/trends"
        variant="trends"
      />
    );
  }

  const asin = params.ASIN.trim().toUpperCase();

  const [product, categoryId] = await Promise.all([
    checkProductExistsInDb(asin),
    getCategoryFromDb(asin)
  ]);

  if (!categoryId || !product) {
    return notFound();
  }

  const [reviewAnalysisRows, dimensionCooldowns, campaignCooldowns] = await Promise.all([
    getReviewAnalysisFromDb(asin),
    getDimensionCooldowns(asin),
    getCampaignDimensionCooldowns(asin)
  ]);
  const chartData = getChartDataFromReviewAnalysis(reviewAnalysisRows);
  // Used to prevent generating insights or campaigns if no new reviews since last generation
  const latestReviewDate = reviewAnalysisRows.reduce<string | null>(
    (max, row) =>
      !max || new Date(row.review_date) > new Date(max) ? row.review_date : max,
    null
  );

  return (
    <Trends
      reviewAnalysisData={chartData}
      dimensionCooldowns={dimensionCooldowns}
      campaignCooldowns={campaignCooldowns}
      latestReviewDate={latestReviewDate}
      asin={asin}
      productLine={product.product_line}
      variant={product.variant}
    />
  );
};

export default Page;
