import * as Select from '@radix-ui/react-select';
import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

const SelectItem = ({
  children,
  className,
  ...props
}: Select.SelectItemProps & { children: React.ReactNode }) => {
  return (
    <Select.Item
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50',
        className
      )}
      {...props}>
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <Select.ItemIndicator>
          <Check className="h-4 w-4" />
        </Select.ItemIndicator>
      </span>
      <Select.ItemText>{children}</Select.ItemText>
    </Select.Item>
  );
};

export { SelectItem };
