import { ProductForm } from './components/product-form';
import { ProductsTable } from './components/products-table';

type TProductsProps = {
  categoriesData: GroupedCategory[];
  productsData: TProduct[];
};

const Products = ({ categoriesData, productsData }: TProductsProps) => {
  return (
    <div>
      <div className="m-4">
        <ProductForm categoriesData={categoriesData} />
      </div>

      <div className="mt-4">
        <ProductsTable data={productsData} />
      </div>
    </div>
  );
};

export { Products };
