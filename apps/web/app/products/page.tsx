import { Suspense } from 'react';

import { Products } from '@/components/products/products';
import { getOrganizationForCurrentUser } from '@/lib/services/organization';
import {
  getCategoriesData,
  getProductLines,
  getProductsData
} from '@/lib/services/products';

const Page = async () => {
  const [categoriesData, productsData, productLines, organization] = await Promise.all([
    getCategoriesData(),
    getProductsData(),
    getProductLines(),
    getOrganizationForCurrentUser()
  ]);

  return (
    <Suspense fallback={<div className="px-6 py-8 text-muted-foreground animate-pulse">Loading products...</div>}>
      <Products
        categoriesData={categoriesData}
        productsData={productsData}
        productLines={productLines}
        organizationName={organization?.name ?? null}
      />
    </Suspense>
  );
};

export default Page;
