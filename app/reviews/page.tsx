import { ApifyClient } from 'apify-client';

import { Reviews } from '@/components/reviews/reviews';

const getReviewsDataFromApify = async () => {
  const client = new ApifyClient({
    token: process.env.APIFY_API_TOKEN
  });

  const input = {
    input: [
      {
        asin: 'B08L7RJWTW',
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

  return items || [];
};

const Page = async () => {
  // Try to get data from database

  // If no data, get data from Apify, insert into database, and return data

  // const data = await getReviewsDataFromApify();


  return <Reviews />;
};

export default Page;
