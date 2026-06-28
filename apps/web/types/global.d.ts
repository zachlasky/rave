type TProduct = {
  asin: string;
  id: string;
  product_line: string;
  variant: string;

  product_category_id?: string;
};

type TCategory = {
  id: string;
  group: string;
  name: string;
};

type TDimension = {
  id: string;
  name: string;
};

type GroupedCategory = {
  group: string;
  items: { id: string; name: string }[];
};

type TReview = {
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

type TReviewSummary = {
  five_star_percentage: number;
  four_star_percentage: number;
  three_star_percentage: number;
  two_star_percentage: number;
  one_star_percentage: number;
  product_rating: string;
  count_ratings: number;
  count_reviews: number;

  amazon_product_id?: string;
};

type TReviewAnalysis = {
  asin: string;
  amazon_product_id: string;
  review_date: string;
  review_id: string;
  language: string;
  dimensions: {
    id: string;
    name: string;
    score: number | null;
    confidence: number;
    evidence: string[];
    reasons: string[];
  }[];
  key_positives: string[];
  key_negatives: string[];
  is_spam_or_low_signal: boolean;
  notes: string;
};
