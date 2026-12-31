// @vitest-environment node
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import stylebook from './astro.ts';

const root = pathToFileURL(`${path.resolve(import.meta.dirname, '../../../examples/astro')}/`);

// what the integration hands Astro for a command
function configFor(command: string, options?: Parameters<typeof stylebook>[0]) {
  const added: { vite: { plugins: { name: string }[] } }[] = [];
  stylebook(options).hooks['astro:config:setup']({
    command,
    config: { root },
    updateConfig: config => added.push(config),
  });
  return added;
}

describe('the Astro integration', () => {
  test('adds the stylebook to the dev server', () => {
    const added = configFor('dev');
    expect(added).toHaveLength(1);
    expect(added[0].vite.plugins.map(plugin => plugin.name)).toEqual(['stylebook']);
  });

  test('adds nothing to a build, a preview or a sync', () => {
    expect(configFor('build')).toEqual([]);
    expect(configFor('preview')).toEqual([]);
    expect(configFor('sync')).toEqual([]);
  });
});
