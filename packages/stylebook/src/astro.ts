import { fileURLToPath } from 'node:url';
import type { StylebookConfig } from './scan/config.ts';
import { stylebook as plugin } from './vite.ts';

// the stylebook on an Astro site: at an address of `astro dev`, and nowhere in a build.
//
//   // astro.config.mjs
//   import stylebook from '@aoxborrow/stylebook/astro';
//
//   export default defineConfig({
//     integrations: [react(), stylebook()],
//   });
//
// It is no page of the site's. Under `astro dev` the integration adds the stylebook's Vite
// plugin, and the plugin answers for the address from the site's own dev server, so the site's
// Tailwind, React and import alias are the ones the stories are built with. Any other command
// (build, preview, sync) adds nothing: a build has no page, script or style of the stylebook's

export interface StylebookAstroOptions {
  // the address the stylebook is served at, and the ones under it. Default: /stylebook
  path?: string;
  // the config, in place of the project's stylebook.config.ts
  config?: StylebookConfig;
}

// what of Astro's integration API this uses, written out so the package needs nothing of Astro.
// updateConfig takes Astro's own config, which is Astro's to name: never stands for it
interface Setup {
  command: string;
  config: { root: URL };
  updateConfig: (config: never) => unknown;
}

export interface StylebookIntegration {
  name: string;
  hooks: { 'astro:config:setup': (setup: Setup) => void };
}

export default function stylebook(options: StylebookAstroOptions = {}): StylebookIntegration {
  return {
    name: '@aoxborrow/stylebook',
    hooks: {
      'astro:config:setup': ({ command, config, updateConfig }) => {
        if (command !== 'dev') return;
        const added = {
          vite: {
            plugins: [
              plugin({
                root: fileURLToPath(config.root),
                config: options.config,
                page: options.path ?? '/stylebook',
              }),
            ],
          },
        };
        updateConfig(added as never);
      },
    },
  };
}
