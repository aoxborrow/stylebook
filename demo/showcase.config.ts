import type { ShowcaseConfig } from '@aoxborrow/showcase/scan';

// the demo needs almost nothing here: it has a components.json, which names the stock
// components' folder and the theme's CSS file, and the rest is the defaults (stories in
// components, patterns in patterns, icons in components/icons)
const config: ShowcaseConfig = {
  title: 'Showcase',
  typography: {
    sample: 'Sphinx of black quartz, judge my vow',
  },
  // a page of the demo's own, in the panel under Colors
  pages: [{ label: 'Chart colors', file: 'pages/ChartColors.tsx', section: 'colors' }],
};

export default config;
