import { ProductForm } from './components/product-form';
import { ProductsTable } from './components/products-table';

type TProductsProps = {
  categoriesData: GroupedCategory[];
  productsData: TProduct[];
};

const Products = ({ categoriesData, productsData }: TProductsProps) => {
  return (
    <div className="px-6 py-8 animate-fade-in-up">
      <div className="mb-6">
        <ProductForm categoriesData={categoriesData} />
      </div>

      <div>
        <ProductsTable data={productsData} />
      </div>
    </div>
  );
};

export { Products };
