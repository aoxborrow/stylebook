'use client';

// the showcase's component, for any React app. It runs in the browser, and everything it needs
// of the project comes in as props: see scan (the manifest) and Loaders
export { Showcase, type ShowcaseProps } from './ui/Showcase.tsx';
export type { Loaders } from './ui/context.ts';
export { restoreScript, type Theme } from './ui/panel.ts';
export type * from './manifest.ts';
