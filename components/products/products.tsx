import { ProductForm } from './components/product-form';
import { ProductTable } from './components/product-table';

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
        <ProductTable data={data} />
      </div>
    </div>
  );
};

export { Products };
