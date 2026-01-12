type TReviewTableProps = {
  data: TReview[];
};

const ReviewTable = ({ data }: TReviewTableProps) => {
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
          {data.map((product) => (
            <tr key={product.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {product.rating}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.title}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export { ReviewTable };
