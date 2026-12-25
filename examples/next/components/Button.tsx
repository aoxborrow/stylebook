import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

const buttonVariants = cva('inline-flex items-center rounded-md font-medium disabled:opacity-50', {
  variants: {
    variant: {
      primary: 'bg-primary text-primary-foreground hover:opacity-90',
      outline: 'border border-border bg-background hover:bg-card',
    },
    size: {
      sm: 'h-8 px-3 text-xs',
      md: 'h-9 px-4 text-sm',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

export function Button({
  variant,
  size,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return (
    <button type="button" className={buttonVariants({ variant, size, className })} {...props} />
  );
}
