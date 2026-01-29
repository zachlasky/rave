// TODO: Make call to ai, and display here in a graph
// TODO: MOVE the ai call to a background job once we are deployed to a server

import { notFound } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

type TPageProps = {
  searchParams: {
    ASIN: string;
  };
};

const getDimensions = async (categoryId: string): Promise<string[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('product_category_dimensions')
    .select('*')
    .eq('product_category_id', categoryId);
  if (error) {
    console.error('Error fetching dimensions: ', error);
    return [];
  }

  return data.map((dimension) => dimension.name);
};

// TODO: Get reviews here as well
const getCategory = async (asin: string): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('amazon_products')
    .select(`product_categories (id)`)
    .eq('asin', asin)
    .single();
  if (error) {
    console.error('Error fetching dimensions: ', error);
    return null;
  }

  return data?.product_categories?.id;
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  if (!params?.ASIN) {
    return notFound();
  }

  const asin = params.ASIN.trim().toUpperCase();

  const categoryId = await getCategory(asin);
  console.log('categoryId', categoryId);
  if (!categoryId) {
    return notFound();
  }

  const dimensions = await getDimensions(categoryId);
  console.log('dimensions', dimensions);

  return <div>hi</div>;
};

export default Page;
