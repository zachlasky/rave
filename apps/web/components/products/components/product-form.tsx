'use client';

import * as Dialog from '@radix-ui/react-dialog';
import * as Select from '@radix-ui/react-select';
import { X, Plus, ChevronDown } from 'lucide-react';
import { useState, FormEvent } from 'react';

import { useRouter } from 'next/navigation';

import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/providers/user-provider';

import { SelectItem } from './select-item';

const CREATE_NEW_VALUE = '__create_new__';

type TProductFormProps = {
  categoriesData: GroupedCategory[];
  productLines: string[];
};

const ProductForm = ({ categoriesData, productLines }: TProductFormProps) => {
  const router = useRouter();
  const { organization, user } = useUser();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [productLineMode, setProductLineMode] = useState<'select' | 'new'>(
    productLines.length > 0 ? 'select' : 'new'
  );
  const [selectedProductLine, setSelectedProductLine] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const productLine =
      productLineMode === 'new'
        ? (formData.get('product_line_new') as string)
        : selectedProductLine || (formData.get('product_line') as string);
    const variant = formData.get('variant');
    const asin = formData.get('asin');
    const categoryId = formData.get('category');

    const supabase = createClient();
    const { error } = await supabase.from('amazon_products').insert({
      product_line: productLine,
      variant,
      asin,
      organization_id: organization?.id,
      product_category_id: categoryId,
      created_by: user?.id
    });
    if (error) {
      console.error('Error inserting product: ', error);
      setLoading(false);
      return;
    }

    router.refresh();
    setLoading(false);
    setOpen(false);
    setProductLineMode('select');
    setSelectedProductLine('');
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setProductLineMode(productLines.length > 0 ? 'select' : 'new');
      setSelectedProductLine('');
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <button className="inline-flex items-center justify-center rounded-lg bg-chart-5 px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-chart-5 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50">
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-background/80 backdrop-blur-sm'
          )}
        />
        <Dialog.Content
          className={cn(
            'fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border border-border bg-card p-6 shadow-xl rounded-lg duration-200'
          )}>
          <div className="flex flex-col space-y-1.5 text-center sm:text-left">
            <Dialog.Title className="font-display text-lg font-semibold leading-none tracking-tight text-foreground">
              Add Product
            </Dialog.Title>
            <Dialog.Description className="text-sm text-muted-foreground">
              Add a new product to collect reviews and unlock trends, insights, and campaigns. Click Submit when you&apos;re done.
            </Dialog.Description>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="product_line" className="text-right text-sm font-medium text-foreground">
                Product Line
              </label>
              <div className="col-span-3 space-y-2">
                {productLineMode === 'select' && productLines.length > 0 ? (
                  <Select.Root
                    value={selectedProductLine}
                    onValueChange={(v) => {
                      if (v === CREATE_NEW_VALUE) {
                        setProductLineMode('new');
                        setSelectedProductLine('');
                      } else {
                        setSelectedProductLine(v);
                      }
                    }}
                    required>
                    <Select.Trigger
                      id="product_line"
                      className="flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-chart-5 focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground">
                      <Select.Value placeholder="Select or create product line" />
                      <Select.Icon>
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      </Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Content className="z-50 min-w-32 overflow-hidden rounded-md border border-border bg-card text-foreground shadow-lg">
                        <Select.Viewport className="p-1">
                          {productLines.map((line) => (
                            <SelectItem key={line} value={line}>
                              {line}
                            </SelectItem>
                          ))}
                          <Select.Separator className="my-1 h-px bg-border" />
                          <SelectItem value={CREATE_NEW_VALUE}>
                            + Create new product line
                          </SelectItem>
                        </Select.Viewport>
                      </Select.Content>
                    </Select.Portal>
                  </Select.Root>
                ) : (
                  <div className="flex gap-2">
                    <input
                      id="product_line_new"
                      name="product_line_new"
                      className="flex h-10 flex-1 rounded-md border border-input bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-chart-5 focus:ring-offset-2 focus:ring-offset-background"
                      placeholder="e.g. Protein Powder"
                      required
                      autoFocus={productLineMode === 'new'}
                    />
                    {productLines.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setProductLineMode('select')}
                        className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
                        Cancel
                      </button>
                    )}
                  </div>
                )}
                {productLines.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Enter a new product line name.
                  </p>
                )}
              </div>
              {productLineMode === 'select' && selectedProductLine && (
                <input type="hidden" name="product_line" value={selectedProductLine} />
              )}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="variant" className="text-right text-sm font-medium text-foreground">
                Variant
              </label>
              <input
                id="variant"
                name="variant"
                className="col-span-3 flex h-10 w-full rounded-md border border-input bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-chart-5 focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. Chocolate Flavor"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="asin" className="text-right text-sm font-medium text-foreground">
                ASIN
              </label>
              <input
                id="asin"
                name="asin"
                className="col-span-3 flex h-10 w-full rounded-md border border-input bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-chart-5 focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. B00..."
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="category" className="text-right text-sm font-medium text-foreground">
                Category
              </label>
              <Select.Root name="category" required>
                <Select.Trigger
                  id="category"
                  className="col-span-3 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-chart-5 focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground">
                  <Select.Value placeholder="Select a category" />
                  <Select.Icon>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className="z-50 min-w-32 overflow-hidden rounded-md border border-border bg-card text-foreground shadow-lg">
                    <Select.Viewport className="p-1">
                      {categoriesData.map((category, index) => (
                        <div key={category.group}>
                          <Select.Group>
                            <Select.Label className="py-1.5 pl-8 pr-2 text-sm font-semibold text-muted-foreground">
                              {category.group}
                            </Select.Label>
                            {category.items.map((item) => {
                              return (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name}
                                </SelectItem>
                              );
                            })}
                          </Select.Group>
                          {index < categoriesData.length - 1 && (
                            <Select.Separator className="my-1 h-px bg-border" />
                          )}
                        </div>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            </div>
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-lg bg-chart-5 px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-chart-5 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
          <Dialog.Close asChild>
            <button className="absolute right-4 top-4 rounded-sm opacity-70 text-muted-foreground hover:text-foreground transition-colors hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-chart-5 focus:ring-offset-2 focus:ring-offset-background disabled:pointer-events-none">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export { ProductForm };
