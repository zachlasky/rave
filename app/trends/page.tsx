import { notFound } from 'next/navigation';

import { ProductSelector } from '@/components/product-selector';
import { Trends } from '@/components/trends/trends';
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
    return <ProductSelector title="Select a product to view trends" basePath="/trends" />;
  }

  const asin = params.ASIN.trim().toUpperCase();

  const categoryId = await getCategoryFromDb(asin);
  if (!categoryId) {
    return notFound();
  }

  const reviewAnalysisRows = await getReviewAnalysisFromDb(asin);
  const chartData = getChartDataFromReviewAnalysis(reviewAnalysisRows);

  return <Trends reviewAnalysisData={chartData} />;
};

export default Page;
