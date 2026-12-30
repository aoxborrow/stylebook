import type { ComponentProps } from 'react';

// a router's link, for the stories that show a component rendered as one: here a plain <a>,
// so the stories need no router
export function Link(props: ComponentProps<'a'>) {
  return <a {...props} />;
}
