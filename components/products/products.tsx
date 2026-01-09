import { ProductForm } from './product-form';
import { ProductTable } from './product-table';

const Products = () => {
  return (
    <div>
      <div className="mt-4">
        <ProductForm />
      </div>

      <div className="mt-4">
        <ProductTable />
      </div>
    </div>
  );
};

export { Products };
