import { ProductSelector } from '@/components/product-selector';
import { Campaigns } from '@/components/campaigns/campaigns';
import { checkProductExistsInDb } from '@/lib/services/reviews';
import { getArchivedCampaignsFromDb } from '@/lib/services/campaigns';

type TPageProps = {
  searchParams: Promise<{ ASIN?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN?.trim()) {
    return (
      <ProductSelector
        title="Select a product to view archived campaigns"
        basePath="/campaigns/archived"
        variant="campaigns"
      />
    );
  }

  const asin = params.ASIN.trim().toUpperCase();
  const [product, campaignsData] = await Promise.all([
    checkProductExistsInDb(asin),
    getArchivedCampaignsFromDb(asin)
  ]);

  return (
    <Campaigns
      campaigns={campaignsData?.campaigns ?? []}
      asin={asin}
      productLine={product?.product_line}
      variant={product?.variant}
      view="archived"
    />
  );
};

export default Page;
