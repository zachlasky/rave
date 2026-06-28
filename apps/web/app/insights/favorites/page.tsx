import { ProductSelector } from '@/components/product-selector';
import { Insights } from '@/components/insights/insights';
import { checkProductExistsInDb } from '@/lib/services/reviews';
import { getFavoriteInsightsFromDb } from '@/lib/services/insights';

type TPageProps = {
  searchParams: Promise<{ ASIN?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN?.trim()) {
    return (
      <ProductSelector
        title="Select a product to view favorite insights"
        basePath="/insights/favorites"
        variant="insights"
      />
    );
  }

  const asin = params.ASIN.trim().toUpperCase();
  const [product, insightsData] = await Promise.all([
    checkProductExistsInDb(asin),
    getFavoriteInsightsFromDb(asin)
  ]);

  return (
    <Insights
      insights={insightsData?.insights ?? []}
      asin={asin}
      productLine={product?.product_line}
      variant={product?.variant}
      view="favorites"
    />
  );
};

export default Page;
