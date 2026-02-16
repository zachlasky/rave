import { notFound } from 'next/navigation';

import { Trends } from '@/components/trends/trends';
import {
  getCategoryFromDb,
  getChartDataFromReviewAnalysis,
  getReviewAnalysisFromDb
} from '@/lib/services/trends';

type TPageProps = {
  searchParams: {
    ASIN: string;
  };
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN) {
    return notFound();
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
