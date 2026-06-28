import { ProductSelector } from '@/components/product-selector';
import { Campaigns } from '@/components/campaigns/campaigns';
import { checkProductExistsInDb } from '@/lib/services/reviews';
import { getFavoriteCampaignsFromDb } from '@/lib/services/campaigns';

type TPageProps = {
  searchParams: Promise<{ ASIN?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN?.trim()) {
    return (
      <ProductSelector
        title="Select a product to view favorited campaigns"
        basePath="/campaigns/favorites"
        variant="campaigns"
      />
    );
  }

  const asin = params.ASIN.trim().toUpperCase();
  const [product, campaignsData] = await Promise.all([
    checkProductExistsInDb(asin),
    getFavoriteCampaignsFromDb(asin)
  ]);

  return (
    <Campaigns
      campaigns={campaignsData?.campaigns ?? []}
      asin={asin}
      productLine={product?.product_line}
      variant={product?.variant}
      view="favorites"
    />
  );
};

export default Page;
