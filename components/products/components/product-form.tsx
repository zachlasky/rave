'use client';

import * as Dialog from '@radix-ui/react-dialog';
import * as Select from '@radix-ui/react-select';
import { X, Plus, ChevronDown } from 'lucide-react';
import { useState, FormEvent } from 'react';

import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/providers/user-provider';

import { SelectItem } from './select-item';

const ProductForm = () => {
  const { organization, user } = useUser();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const productLine = formData.get('product_line');
    const variant = formData.get('variant');
    const asin = formData.get('asin');
    const category = formData.get('category');

    const supabase = createClient();
    const { error } = await supabase.from('amazon_products').insert({
      product_line: productLine,
      variant,
      asin,
      category,
      organization_id: organization?.id,
      created_by: user?.id
    });
    if (error) {
      console.error('Error inserting product: ', error);
      return;
    }

    setLoading(false);
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:cursor-pointer hover:bg-black/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          )}
        />
        <Dialog.Content
          className={cn(
            'fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-white p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg'
          )}>
          <div className="flex flex-col space-y-1.5 text-center sm:text-left">
            <Dialog.Title className="text-lg font-semibold leading-none tracking-tight">
              Add Product
            </Dialog.Title>
            <Dialog.Description className="text-sm text-gray-500">
              Add a new product to track reviews. Click submit when you&apos;re done.
            </Dialog.Description>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="product_line" className="text-right text-sm font-medium">
                Product Line
              </label>
              <input
                id="product_line"
                name="product_line"
                className="col-span-3 flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. Protein Powder"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="variant" className="text-right text-sm font-medium">
                Variant
              </label>
              <input
                id="variant"
                name="variant"
                className="col-span-3 flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. Chocolate Flavor"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="asin" className="text-right text-sm font-medium">
                ASIN
              </label>
              <input
                id="asin"
                name="asin"
                className="col-span-3 flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="e.g. B00..."
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="category" className="text-right text-sm font-medium">
                Category
              </label>
              <Select.Root name="category" required>
                <Select.Trigger
                  id="category"
                  className="col-span-3 flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-gray-400">
                  <Select.Value placeholder="Select a category" />
                  <Select.Icon>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className="z-50 min-w-32 overflow-hidden rounded-md border bg-white text-black shadow-md animate-in fade-in-80">
                    <Select.Viewport className="p-1">
                      <Select.Group>
                        <Select.Label className="py-1.5 pl-8 pr-2 text-sm font-semibold text-gray-500">
                          Ingestible Supplements
                        </Select.Label>
                        <SelectItem value="Protein Powder">Protein Powder</SelectItem>
                        <SelectItem value="Greens / Superfood Powder">
                          Greens / Superfood Powder
                        </SelectItem>
                        <SelectItem value="Vitamins & Minerals">Vitamins & Minerals</SelectItem>
                        <SelectItem value="Herbal / Botanical Supplement">
                          Herbal / Botanical Supplement
                        </SelectItem>
                        <SelectItem value="Functional Supplement">
                          Functional Supplement (Energy, Sleep, Focus, etc.)
                        </SelectItem>
                      </Select.Group>

                      <Select.Separator className="my-1 h-px bg-gray-100" />

                      <Select.Group>
                        <Select.Label className="py-1.5 pl-8 pr-2 text-sm font-semibold text-gray-500">
                          Edibles & Drinks
                        </Select.Label>
                        <SelectItem value="Gummies / Chewables">Gummies / Chewables</SelectItem>
                        <SelectItem value="Functional Beverage">Functional Beverage</SelectItem>
                        <SelectItem value="Nutrition Bars / Snacks">
                          Nutrition Bars / Snacks
                        </SelectItem>
                      </Select.Group>

                      <Select.Separator className="my-1 h-px bg-gray-100" />

                      <Select.Group>
                        <Select.Label className="py-1.5 pl-8 pr-2 text-sm font-semibold text-gray-500">
                          Topical & External Use
                        </Select.Label>
                        <SelectItem value="Topical Cream / Lotion">
                          Topical Cream / Lotion
                        </SelectItem>
                        <SelectItem value="Balm / Oil / Salve">Balm / Oil / Salve</SelectItem>
                      </Select.Group>

                      <Select.Separator className="my-1 h-px bg-gray-100" />

                      <Select.Group>
                        <Select.Label className="py-1.5 pl-8 pr-2 text-sm font-semibold text-gray-500">
                          Personal Care
                        </Select.Label>
                        <SelectItem value="Skin Care">Skin Care</SelectItem>
                        <SelectItem value="Oral Care">Oral Care</SelectItem>
                      </Select.Group>

                      <Select.Separator className="my-1 h-px bg-gray-100" />

                      <Select.Group>
                        <Select.Label className="py-1.5 pl-8 pr-2 text-sm font-semibold text-gray-500">
                          Other
                        </Select.Label>
                        <SelectItem value="Wellness Accessory">Wellness Accessory</SelectItem>
                        <SelectItem value="Other / Not Listed">Other / Not Listed</SelectItem>
                      </Select.Group>
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            </div>
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:cursor-pointer hover:bg-black/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
          <Dialog.Close asChild>
            <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:cursor-pointer hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-gray-100 data-[state=open]:text-gray-500">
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
