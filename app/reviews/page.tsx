import { notFound } from 'next/navigation';

import { Reviews } from '@/components/reviews/reviews';
import { checkProductExistsInDb, getReviewsData } from '@/lib/services/reviews';
import { summarizeReviews } from '@/lib/services/reviews-analysis';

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
  const reviewsAnalysis = await summarizeReviews(reviews, product);
  console.log('reviewsAnalysis', reviewsAnalysis);

  return (
    <Reviews
      product={product}
      reviewsData={reviews}
      reviewsSummaryData={reviewsSummary}
      reviewsAnalysis={reviewsAnalysis}
    />
  );
};

export default Page;
