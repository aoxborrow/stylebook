/// <reference types="astro/client" />

// an Astro component, as a stories file imports it. Astro's own tools read the file itself;
// the plain type checker only needs it to be something
declare module '*.astro' {
  const component: (props: Record<string, unknown>) => unknown;
  export default component;
}
