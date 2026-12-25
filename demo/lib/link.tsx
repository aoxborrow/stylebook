import type { ComponentProps } from 'react';

// a router's link, for the stories that show a component rendered as one: here a plain <a>,
// since the demo has no router
export function Link(props: ComponentProps<'a'>) {
  return <a {...props} />;
}
