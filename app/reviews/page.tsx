import { notFound } from 'next/navigation';

import { Reviews } from '@/components/reviews/reviews';
import { checkProductExistsInDb, getReviewsData } from '@/lib/services/reviews';

type TPageProps = {
  searchParams: {
    ASIN: string;
  };
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  // If no ASIN in params, return not found
  if (!params?.ASIN) {
    return notFound();
  }

  const asin = params.ASIN.trim().toUpperCase();

  // If product does not exist in database, return not found
  const product = await checkProductExistsInDb(asin);
  if (!product?.id) {
    return notFound();
  }

  // Get reviews data from database or API
  const { reviews, reviewsSummary } = await getReviewsData(asin, product.id);

  return <Reviews product={product} reviewsData={reviews} reviewsSummaryData={reviewsSummary} />;
};

export default Page;
