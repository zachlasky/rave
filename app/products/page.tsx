import { Suspense } from 'react';

import { Products } from '@/components/products/products';
import { getCategoriesData, getProductsData } from '@/lib/services/products';

const Page = async () => {
  const [categoriesData, productsData] = await Promise.all([
    getCategoriesData(),
    getProductsData()
  ]);

  return (
    <Suspense fallback={<div>Loading products...</div>}>
      <Products categoriesData={categoriesData} productsData={productsData} />
    </Suspense>
  );
};

export default Page;
