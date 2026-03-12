import { Campaigns } from '@/components/campaigns/campaigns';
import { ProductSelector } from '@/components/product-selector';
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
        title="Select a product to view campaigns"
        basePath="/campaigns"
        variant="campaigns"
        highlightWords={1}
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
              <span className="text-chart-3">Campaigns</span> for {product.product_line} —{' '}
              {product.variant}
            </>
          ) : (
            <span className="text-chart-3">Campaigns</span>
          )}
        </h2>
        <p className="text-muted-foreground text-sm">
          No campaigns yet for this product.
        </p>
      </div>
    );
  }

  return (
    <Campaigns
      campaigns={insightsData.campaigns}
      asin={asin}
      productLine={product?.product_line}
      variant={product?.variant}
    />
  );
};

export default Page;
