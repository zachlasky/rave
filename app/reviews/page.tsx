import { ApifyClient } from 'apify-client';
import { notFound } from 'next/navigation';

import { Reviews } from '@/components/reviews/reviews';
import { createClient } from '@/lib/supabase/server';

type TPageProps = {
  searchParams: {
    ASIN: string;
  };
};

type TApiReviewItem = {
  asin: string;
  productTitle: string;
  currentPage: number;
  reviewId: string;
  text: string;
  date: string;
  rating: number;
  title: string;
  userName: string;
  numberOfHelpful: number;
  variationId: string;
  profilePath: string;
};

const mapApiItemsToReviewItems = (items: TApiReviewItem[]): TReview[] => {
  return items.map((item) => ({
    asin: item.asin,
    product_title: item.productTitle,
    current_page: item.currentPage,
    review_id: item.reviewId,
    text: item.text,
    date: item.date,
    rating: item.rating,
    title: item.title,
    user_name: item.userName,
    number_of_helpful: item.numberOfHelpful,
    variation_id: item.variationId,
    profile_path: item.profilePath
  }));
};

const checkProductExistsInDb = async (ASIN: string): Promise<boolean> => {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from('amazon_products')
    .select('*', { count: 'exact', head: true }) // head: true only returns count, no data
    .eq('asin', ASIN);

  if (error) {
    console.error('Error checking product existence:', error);
    return false;
  }

  return (count || 0) > 0;
};

const getReviewsDataFromDb = async (ASIN: string): Promise<TReview[]> => {
  const supabase = await createClient();

  const { data, error } = await supabase.from('amazon_reviews').select('*').eq('asin', ASIN);
  if (error) {
    console.error('Error fetching amazon reviews: ', error);
    return [];
  }

  return data || [];
};

const getReviewsDataFromApi = async (ASIN: string): Promise<TReview[]> => {
  const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN
  });

  const input = {
    input: [
      {
        asin: ASIN,
        domainCode: 'com',
        sortBy: 'recent',
        maxPages: 1,
        reviewerType: 'all_reviews',
        formatType: 'current_format',
        mediaType: 'all_contents'
      }
    ]
  };

  const run = await client.actor(`${process.env.APIFY_ACTOR_ID}`).call(input);
  const { items } = await client.dataset(run.defaultDatasetId).listItems();
  const reviewItems = mapApiItemsToReviewItems(items as TApiReviewItem[]);

  const supabase = await createClient();

  const { error } = await supabase.from('amazon_reviews').insert(reviewItems);
  // TODO: Insert into reviewsSummary
  if (error) {
    console.error('Error inserting amazon reviews: ', error);
    return [];
  }

  return reviewItems || [];
};

const Page = async ({ searchParams }: TPageProps) => {
  const params = await searchParams;

  // If no ASIN in params, return not found
  if (!params?.ASIN) {
    return notFound();
  }

  // If product does not exist in database, return empty reviews
  const isProductInDb = await checkProductExistsInDb(params.ASIN);
  if (!isProductInDb) {
    return <Reviews data={[]} />;
  }

  // Try to get review data from database
  const dbData = await getReviewsDataFromDb(params.ASIN);
  if (dbData.length > 0) {
    return <Reviews data={dbData} />;
  }

  // If no review data from database, get reviewdata from Apify API, insert into database, and return data
  const apiData = await getReviewsDataFromApi(params.ASIN);
  return <Reviews data={apiData} />;
};

export default Page;
