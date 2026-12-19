import { cva } from 'class-variance-authority';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-canvas hover:bg-primary/90',
        secondary: 'border border-line bg-elevated text-fg hover:bg-selected',
        ghost: 'text-fg-2 hover:bg-elevated hover:text-fg',
        danger: 'bg-critical/15 text-critical ring-1 ring-inset ring-critical/30 hover:bg-critical/25',
        success: 'bg-success/15 text-success ring-1 ring-inset ring-success/30 hover:bg-success/25',
      },
      size: {
        sm: 'h-8 px-3',
        md: 'h-9 px-4',
        icon: 'size-9',
        iconSm: 'size-8',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

export function Button({ className, variant, size, asChild, ...props }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
