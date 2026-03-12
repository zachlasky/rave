import { notFound } from 'next/navigation';

import { ProductSelector } from '@/components/product-selector';
import { Insights } from '@/components/insights/insights';
import { getInsightsFromDb } from '@/lib/services/insights';

type TPageProps = {
  searchParams: Promise<{ ASIN?: string }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN?.trim()) {
    return <ProductSelector title="Select a product to view insights" basePath="/insights" />;
  }

  const asin = params.ASIN.trim().toUpperCase();
  const insightsData = await getInsightsFromDb(asin);

  if (!insightsData) {
    return (
      <div className="text-muted-foreground text-sm py-8">
        No insights yet for this product.
      </div>
    );
  }

  return (
    <Insights campaigns={insightsData.campaigns} insights={insightsData.insights} />
  );
};

export default Page;
