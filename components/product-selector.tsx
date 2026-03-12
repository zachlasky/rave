import Link from 'next/link';

import { getProductsData } from '@/lib/services/products';

type TProductSelectorProps = {
  title: string;
  basePath: string;
  variant?: 'reviews' | 'trends' | 'insights' | 'campaigns';
  /** Number of words from the end to highlight with the variant color (default: 1) */
  highlightWords?: number;
};

const cardVariants = {
  reviews: 'hover:border-primary/50 hover:bg-primary/20',
  trends: 'hover:border-chart-2/50 hover:bg-chart-2/10',
  insights: 'hover:border-chart-4/50 hover:bg-chart-4/10',
  campaigns: 'hover:border-chart-3/50 hover:bg-chart-3/10'
};

const headingColorVariants = {
  reviews: 'text-primary',
  trends: 'text-chart-2',
  insights: 'text-chart-4',
  campaigns: 'text-chart-3'
};

const ProductSelector = async ({
  title,
  basePath,
  variant = 'reviews',
  highlightWords = 1
}: TProductSelectorProps) => {
  const words = title.split(' ');
  const highlightCount = Math.min(highlightWords, words.length);
  const highlightedPart = words.splice(-highlightCount).join(' ');
  const titlePrefix = words.join(' ');
  const products = await getProductsData();
  const sortedProducts = [...products].sort((a, b) =>
    a.product_line.localeCompare(b.product_line)
  );

  if (sortedProducts.length === 0) {
    return (
      <div className="px-6 py-8 animate-fade-in-up">
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          {titlePrefix}{' '}
          <span className={headingColorVariants[variant]}>{highlightedPart}</span>
        </h2>
        <p className="text-muted-foreground">
          No products yet. Add a product from the Products page first.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-flex items-center rounded-lg bg-chart-5 px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
          Go to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 animate-fade-in-up">
      <h2 className="font-display text-2xl font-bold text-foreground mb-6">
        {titlePrefix}{' '}
        <span className={headingColorVariants[variant]}>{highlightedPart}</span>
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sortedProducts.map((product) => (
          <Link
            key={product.id}
            href={`${basePath}?ASIN=${product.asin}`}
            className={`block rounded-lg border border-border bg-card p-4 transition-colors ${cardVariants[variant]}`}>
            <p className="font-medium text-foreground">{product.product_line}</p>
            <p className="text-sm text-muted-foreground">{product.variant}</p>
            <p className="mt-1 text-xs font-mono text-muted-foreground">{product.asin}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export { ProductSelector };
