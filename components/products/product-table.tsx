export interface Product {
  id: string;
  productLine: string;
  asin: string;
  variant: string;
}

const ProductTable = () => {
  // Mock data for demonstration
  const products: Product[] = [
    { id: '1', productLine: 'Olly Gummies', asin: 'abc123', variant: 'Berry Flavor' },
    { id: '2', productLine: 'Olly Gummies', asin: 'def123', variant: 'Strawberry Flavor' },
    { id: '3', productLine: 'Gold Bond Hand Lotion', asin: 'abc456', variant: 'Sensitive Skin' },
    { id: '4', productLine: 'Gold Bond Hand Lotion', asin: 'abc789', variant: 'Waterproof' }
  ];

  const sortedProducts = [...products].sort((a, b) => a.productLine.localeCompare(b.productLine));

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
              ASIN
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Variant
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedProducts.map((product) => (
            <tr key={product.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {product.productLine}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.asin}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {product.variant}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export { ProductTable };
