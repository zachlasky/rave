import { Campaigns } from '@/components/campaigns/campaigns';
import { ProductSelector } from '@/components/product-selector';
import { checkProductExistsInDb } from '@/lib/services/reviews';
import { getCampaignsFromDb } from '@/lib/services/campaigns';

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
  const [product, campaignsData] = await Promise.all([
    checkProductExistsInDb(asin),
    getCampaignsFromDb(asin)
  ]);

  return (
    <Campaigns
      campaigns={campaignsData?.campaigns ?? []}
      asin={asin}
      productLine={product?.product_line}
      variant={product?.variant}
    />
  );
};

export default Page;
