import { extendTailwindMerge } from 'tailwind-merge';

// joins class names, a later one replacing an earlier one that sets the same thing. The
// stylebook's own classes all carry the sc: prefix (styles.css), so they can't meet a site's
const merge = extendTailwindMerge({ prefix: 'sc' });

export const cx = (...classes: (string | false | null | undefined)[]) =>
  merge(classes.filter(Boolean).join(' '));
