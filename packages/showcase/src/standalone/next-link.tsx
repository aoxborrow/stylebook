import type { AnchorHTMLAttributes } from 'react';

// next/link, for the standalone server: an <a>. Props only Next reads are dropped
export default function Link({
  href,
  prefetch: _prefetch,
  replace: _replace,
  scroll: _scroll,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string | { pathname?: string };
  prefetch?: unknown;
  replace?: unknown;
  scroll?: unknown;
}) {
  return <a {...props} href={typeof href === 'string' ? href : (href.pathname ?? '#')} />;
}
