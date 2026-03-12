import { Suspense } from 'react';

import { Products } from '@/components/products/products';
import {
  getCategoriesData,
  getProductLines,
  getProductsData
} from '@/lib/services/products';

const Page = async () => {
  const [categoriesData, productsData, productLines] = await Promise.all([
    getCategoriesData(),
    getProductsData(),
    getProductLines()
  ]);

  return (
    <Suspense fallback={<div className="px-6 py-8 text-muted-foreground animate-pulse">Loading products...</div>}>
      <Products
        categoriesData={categoriesData}
        productsData={productsData}
        productLines={productLines}
      />
    </Suspense>
  );
};

export default Page;
