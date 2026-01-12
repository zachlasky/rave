import { ProductForm } from './components/product-form';
import { ProductsTable } from './components/products-table';

type TProductsProps = {
  data: TProduct[];
};

const Products = ({ data }: TProductsProps) => {
  return (
    <div>
      <div className="mt-4">
        <ProductForm />
      </div>

      <div className="mt-4">
        <ProductsTable data={data} />
      </div>
    </div>
  );
};

export { Products };
