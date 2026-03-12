'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { TablePagination } from '@/components/ui/table-pagination';

type TProductsTableProps = {
  data: TProduct[];
};

const PAGE_SIZE = 10;

const ProductsTable = ({ data }: TProductsTableProps) => {
  const router = useRouter();
  const [page, setPage] = useState(1);

  const sortedProducts = useMemo(
    () => [...data].sort((a, b) => a.product_line.localeCompare(b.product_line)),
    [data]
  );

  const totalPages = Math.ceil(sortedProducts.length / PAGE_SIZE);
  const paginatedProducts = useMemo(
    () =>
      sortedProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [sortedProducts, page]
  );

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted/50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Product Line
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                Variant
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
                ASIN
              </th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
            {paginatedProducts.map((product) => (
              <tr
                className="hover:bg-accent/50 cursor-pointer transition-colors"
                key={product.id}
                onClick={() => router.push(`/reviews?ASIN=${product.asin}`)}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground hover:text-chart-3">
                  {product.product_line}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                  {product.variant}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-muted-foreground">
                  {product.asin}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        totalItems={sortedProducts.length}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
};

export { ProductsTable };
