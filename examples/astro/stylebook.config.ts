import type { StylebookConfig } from '@aoxborrow/stylebook/scan';

// the rest is read from components.json and tsconfig.json: the stock components in
// src/components/ui, stories beside components in src/components, patterns in src/patterns
const config: StylebookConfig = {
  title: 'Example site',
  // the stylebook's page loads this in place of the site's stylesheet, which it imports
  css: ['src/stylebook.css'],
};

export default config;
