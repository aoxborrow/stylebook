import { cn } from '@/lib/utils';

// what the two shadcn boards share: --gap, the space between two cards that share a row, and
// the cell a card sits in. The cards read the theme by shadcn's own variable names
// (var(--chart-1) in a chart's config, var(--primary) in a swatch), which this site's theme
// defines (app/theme.css)
export const THEME_ALIASES = '[--gap:--spacing(4)]';

// Three cards are changed for this site's Card. They were drawn against the CardContent of
// shadcn's own site, a plain block. The one its CLI installs is a flex column with a gap (the
// registry folds a rule meant for one kind of content into every CardContent), and in it:
// - a centered chart shrinks to nothing: savings-progress (board 01) and pie-chart-card
//   (board 02) give theirs w-full
// - an item's footer wraps beside its content: savings-targets (board 01) makes its CardContent
//   a block

// as many columns of the original's width (about 23rem) as fit, in place of its fixed 3000px
// canvas of seven. The cards keep its order, column by column
export function Columns({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn('columns-[23rem] gap-4', className)}>{children}</div>;
}

export function Cell({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 break-inside-avoid">{children}</div>;
}
