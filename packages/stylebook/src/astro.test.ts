// @vitest-environment node
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import stylebook from './astro.ts';

const root = pathToFileURL(`${path.resolve(import.meta.dirname, '../../../examples/astro')}/`);

const routes: string[] = [];

// what the integration hands Astro for a command
function configFor(command: string, options?: Parameters<typeof stylebook>[0]) {
  const added: { vite: { plugins: { name: string }[] } }[] = [];
  routes.length = 0;
  stylebook(options).hooks['astro:config:setup']({
    command,
    config: { root },
    updateConfig: config => added.push(config),
    injectRoute: route => routes.push(route.pattern),
  });
  return added;
}

describe('the Astro integration', () => {
  test('adds the stylebook to the dev server', () => {
    const added = configFor('dev');
    expect(added).toHaveLength(1);
    expect(added[0].vite.plugins.map(plugin => plugin.name)).toEqual(['stylebook']);
  });

  test('adds the page that draws an Astro story, on the dev server', () => {
    configFor('dev');
    expect(routes).toEqual(['/_stylebook/story']);
  });

  test('adds nothing to a build, a preview or a sync', () => {
    for (const command of ['build', 'preview', 'sync']) {
      expect(configFor(command)).toEqual([]);
      expect(routes).toEqual([]);
    }
  });
});
