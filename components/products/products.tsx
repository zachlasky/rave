import { ProductForm } from './components/product-form';
import { ProductsTable } from './components/products-table';

type TProductsProps = {
  categoriesData: GroupedCategory[];
  productsData: TProduct[];
  productLines: string[];
  organizationName: string | null;
};

const Products = ({
  categoriesData,
  productsData,
  productLines,
  organizationName
}: TProductsProps) => {
  return (
    <div className="px-6 py-8 animate-fade-in-up">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {organizationName ? (
            <>
              <span className="text-chart-5">Products</span> for {organizationName}
            </>
          ) : (
            <span className="text-chart-5">Products</span>
          )}
        </h2>
        <ProductForm categoriesData={categoriesData} productLines={productLines} />
      </div>

      <div>
        <ProductsTable data={productsData} />
      </div>
    </div>
  );
};

export { Products };
