type TProduct = {
  asin: string;
  id: string;
  product_line: string;
  variant: string;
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
};
