import { ReviewTable } from './components/review-table';

type TReviewsProps = {
  data: TReview[];
};

const Reviews = ({ data }: TReviewsProps) => {
  return <ReviewTable data={data} />;
};

export { Reviews };
