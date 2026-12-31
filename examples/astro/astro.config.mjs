import react from '@astrojs/react';
import stylebook from '@aoxborrow/stylebook/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// a static site: React through @astrojs/react, Tailwind 4 through its Vite plugin. The
// stylebook is at /stylebook under `astro dev`, and a build has none of it
export default defineConfig({
  integrations: [react(), stylebook()],
  vite: { plugins: [tailwindcss()] },
});
