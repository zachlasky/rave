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

  const groupedByProductLine = useMemo(() => {
    const sorted = [...data].sort((a, b) => a.product_line.localeCompare(b.product_line));
    const groups = new Map<string, TProduct[]>();
    for (const p of sorted) {
      const line = p.product_line;
      if (!groups.has(line)) groups.set(line, []);
      groups.get(line)!.push(p);
    }
    return Array.from(groups.entries()).map(([productLine, products]) => ({
      productLine,
      products: products.sort((a, b) => a.variant.localeCompare(b.variant))
    }));
  }, [data]);

  return (
    <div className="flex flex-col gap-8">
      {groupedByProductLine.map(({ productLine, products }) => (
        <ProductLineTable
          key={productLine}
          productLine={productLine}
          products={products}
          onProductClick={(asin) => router.push(`/reviews?ASIN=${asin}`)}
        />
      ))}
    </div>
  );
};

type TProductLineTableProps = {
  productLine: string;
  products: TProduct[];
  onProductClick: (asin: string) => void;
};

const ProductLineTable = ({
  productLine,
  products,
  onProductClick
}: TProductLineTableProps) => {
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  const paginatedProducts = useMemo(
    () => products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [products, page]
  );

  return (
    <div>
      <h3 className="font-display text-lg font-semibold text-chart-3 mb-3">{productLine}</h3>
      <div className="overflow-hidden rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr>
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
                  onClick={() => onProductClick(product.asin)}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground hover:text-chart-3">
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
          totalItems={products.length}
          pageSize={PAGE_SIZE}
        />
      </div>
    </div>
  );
};

export { ProductsTable };
