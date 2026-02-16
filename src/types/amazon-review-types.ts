/**
 * Shared types for Amazon review–related workers (scrape, analyze).
 */

/** Row shape for amazon_reviews table; used by scrape and analyze workers. */
export type TReview = {
  asin: string;
  title: string;
  text: string;
  rating: number;
  id?: string;
  product_title?: string;
  current_page?: number;
  review_id?: string;
  date?: string;
  user_name?: string;
  number_of_helpful?: number;
  variation_id?: string;
  profile_path?: string;
  image_url_list?: string[];
  variation_list?: string[];
  video_url_list?: string[];
  amazon_product_id?: string;
  analysis_status?: string;
};
