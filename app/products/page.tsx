import { Suspense } from 'react';

import { createClient } from '@/lib/supabase/server';
import { Products } from '@/components/products/products';

const groupCategoriesByGroup = (categories: TCategory[]): GroupedCategory[] => {
  const groupedMap = new Map<string, GroupedCategory>();

  categories.forEach((category) => {
    const { group, name } = category;

    if (!groupedMap.has(group)) {
      groupedMap.set(group, {
        group,
        items: []
      });
    }

    const groupEntry = groupedMap.get(group)!;
    groupEntry.items.push(name);
  });

  return Array.from(groupedMap.values());
};

const getCategoriesData = async (): Promise<GroupedCategory[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from('product_categories').select('id, group, name');
  if (error) {
    console.error('Error fetching categories: ', error);
    return [];
  }

  const mappedCategoriesData = groupCategoriesByGroup(data);

  return mappedCategoriesData;
};

const getProductsData = async (): Promise<TProduct[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('amazon_products')
    .select('asin, id, product_line, variant, category');
  if (error) {
    console.error('Error fetching products: ', error);
    return [];
  }

  return data;
};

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
