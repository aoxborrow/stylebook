import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

// no stories file: these two tags list it in the stylebook, where its variants are generated
// @stylebook Data display
// @sample Fixed
const badgeVariants = cva('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', {
  variants: {
    tone: {
      neutral: 'bg-card text-foreground border border-border',
      accent: 'bg-primary text-primary-foreground',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export function Badge({
  tone,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={badgeVariants({ tone, className })} {...props} />;
}
