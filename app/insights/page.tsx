import { ProductSelector } from '@/components/product-selector';
import { Insights } from '@/components/insights/insights';
import { checkProductExistsInDb } from '@/lib/services/reviews';
import { getInsightsFromDb } from '@/lib/services/insights';

type TPageProps = {
  searchParams: Promise<{ ASIN?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN?.trim()) {
    return (
      <ProductSelector
        title="Select a product to view insights"
        basePath="/insights"
        variant="insights"
      />
    );
  }

  const asin = params.ASIN.trim().toUpperCase();
  const [product, insightsData] = await Promise.all([
    checkProductExistsInDb(asin),
    getInsightsFromDb(asin)
  ]);

  if (!insightsData) {
    return (
      <div className="px-6 py-8">
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          {product ? (
            <>
              <span className="text-chart-5">Insights</span> for {product.product_line} —{' '}
              {product.variant}
            </>
          ) : (
            <span className="text-chart-5">Insights</span>
          )}
        </h2>
        <p className="text-muted-foreground text-sm">No insights yet for this product.</p>
      </div>
    );
  }

  return (
    <Insights
      campaigns={insightsData.campaigns}
      insights={insightsData.insights}
      asin={asin}
      productLine={product?.product_line}
      variant={product?.variant}
    />
  );
};

export default Page;
