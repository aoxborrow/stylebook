// for a Next.js app's config: keeps the stylebook's route out of a build, so only `next dev`
// serves it.
//
// Name the route's files page.dev.tsx (and layout.dev.tsx, where it has one) and give the
// config this list:
//
//   import { devPageExtensions } from '@aoxborrow/stylebook/next';
//
//   export default (phase: string): NextConfig => ({
//     pageExtensions: devPageExtensions(phase),
//   });
//
// Next.js takes a file as a route only where its name ends in one of the config's
// pageExtensions. Under the dev server the list has dev.tsx in it, so page.dev.tsx is the
// route's page. In a build it doesn't, so the app has no such route and the address answers
// with the site's own 404: nothing of the stylebook is compiled or shipped

// the endings Next.js reads when a config names none
export const PAGE_EXTENSIONS = ['tsx', 'ts', 'jsx', 'js'];

// PHASE_DEVELOPMENT_SERVER of next/constants, written out so this file needs nothing of Next.js
const DEVELOPMENT = 'phase-development-server';

// the page file endings for a phase (a config's first argument, where it is a function): the
// app's own, and under the dev server each of them after `dev.` too. Pass the app's own
// endings where it has more than the defaults, such as mdx
export function devPageExtensions(phase: string, extensions: string[] = PAGE_EXTENSIONS): string[] {
  return phase === DEVELOPMENT
    ? [...extensions, ...extensions.map(extension => `dev.${extension}`)]
    : extensions;
}
