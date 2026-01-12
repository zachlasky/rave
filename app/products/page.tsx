import { Suspense } from 'react';

import { createClient } from '@/lib/supabase/server';
import { Products } from '@/components/products/products';

const getProductsData = async (): Promise<TProduct[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('amazon_products')
    .select('asin, id, product_line, variant');
  if (error) {
    console.error('Error fetching products: ', error);
    return [];
  }

  return data;
};

const Page = async () => {
  const data = await getProductsData();

  return (
    <Suspense fallback={<div>Loading products...</div>}>
      <Products data={data} />
    </Suspense>
  );
};

export default Page;
