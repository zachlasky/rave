type TReviewsTableProps = {
  reviewsData: TReview[];
};

const ReviewsTable = ({ reviewsData }: TReviewsTableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              RATING
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              TITLE
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              TEXT
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {reviewsData.map((data) => (
            <tr key={data.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{data.rating}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{data.title}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{data.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export { ReviewsTable };
