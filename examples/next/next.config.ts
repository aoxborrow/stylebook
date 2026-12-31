import type { NextConfig } from 'next';
import { devPageExtensions } from '@aoxborrow/stylebook/next';

// the stylebook's page is app/stylebook/[[...path]]/page.dev.tsx, an ending only the dev server
// is given: `next dev` serves /stylebook, and a build has no such route
const config = (phase: string): NextConfig => ({
  pageExtensions: devPageExtensions(phase),
  // no generated AGENTS.md in the example
  agentRules: false,
});

export default config;
