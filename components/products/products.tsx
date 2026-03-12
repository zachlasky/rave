import { ProductForm } from './components/product-form';
import { ProductsTable } from './components/products-table';

type TProductsProps = {
  categoriesData: GroupedCategory[];
  productsData: TProduct[];
  productLines: string[];
};

const Products = ({ categoriesData, productsData, productLines }: TProductsProps) => {
  return (
    <div className="px-6 py-8 animate-fade-in-up">
      <div className="mb-6 flex justify-end">
        <ProductForm categoriesData={categoriesData} productLines={productLines} />
      </div>

      <div>
        <ProductsTable data={productsData} />
      </div>
    </div>
  );
};

export { Products };
