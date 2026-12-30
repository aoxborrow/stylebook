import type { StylebookConfig } from '@aoxborrow/stylebook/scan';

// the demo needs almost nothing here: it has a components.json, which names the stock
// components' folder and the theme's CSS file, and the rest is the defaults (stories in
// components, patterns in patterns, icons in components/icons)
const config: StylebookConfig = {
  title: 'Stylebook',
  typography: {
    sample: 'Sphinx of black quartz, judge my vow',
  },
};

export default config;
