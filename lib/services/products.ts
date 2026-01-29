import { createClient } from '@/lib/supabase/server';

// Helper functions (kept internal to this file)
const groupCategoriesByGroup = (categories: TCategory[]): GroupedCategory[] => {
  const groupedMap = new Map<string, GroupedCategory>();

  categories.forEach((category) => {
    const { group, name, id } = category;

    if (!groupedMap.has(group)) {
      groupedMap.set(group, {
        group,
        items: []
      });
    }

    const groupEntry = groupedMap.get(group)!;
    groupEntry.items.push({ id, name });
  });

  return Array.from(groupedMap.values());
};

// Exported Services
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
    .select('asin, id, product_line, variant');
  if (error) {
    console.error('Error fetching products: ', error);
    return [];
  }

  return data;
};

export { getCategoriesData, getProductsData };
