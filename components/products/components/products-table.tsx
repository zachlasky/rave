'use client';

import { useRouter } from 'next/navigation';

type TProductsTableProps = {
  data: TProduct[];
};

const ProductsTable = ({ data }: TProductsTableProps) => {
  const router = useRouter();

  const sortedProducts = [...data].sort((a, b) => a.product_line.localeCompare(b.product_line));

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Product Line
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Variant
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              ASIN
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedProducts.map((product) => (
            <tr
              className="hover:cursor-pointer hover:bg-blue-50"
              key={product.id}
              onClick={() => router.push(`/reviews?ASIN=${product.asin}`)}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 hover:text-blue-500">
                {product.product_line}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {product.variant}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.asin}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export { ProductsTable };
