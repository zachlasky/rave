import { notFound } from 'next/navigation';

import { ProductSelector } from '@/components/product-selector';
import { Reviews } from '@/components/reviews/reviews';
import { checkProductExistsInDb, getReviewsData } from '@/lib/services/reviews';

type TPageProps = {
  searchParams: Promise<{
    ASIN?: string;
  }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  // If no ASIN, show product selector
  if (!params?.ASIN?.trim()) {
    return <ProductSelector title="Select a product to view reviews" basePath="/reviews" />;
  }

  const asin = params.ASIN.trim().toUpperCase();

  // If product does not exist in database, return not found
  const product = await checkProductExistsInDb(asin);
  if (!product?.id) {
    return notFound();
  }

  // Get reviews data from database or API
  const { reviews, reviewsSummary } = await getReviewsData(product.id);

  return <Reviews product={product} reviewsData={reviews} reviewsSummaryData={reviewsSummary} />;
};

export default Page;
