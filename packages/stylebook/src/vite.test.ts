// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'vite';
import { stylebook } from './vite.ts';

// the module the plugin writes for a project, as Vite takes it in: a list of imports Vite
// refuses (one with nothing in it) only shows when it does
async function virtualModule(root: string) {
  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [stylebook({ root, page: true })],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    return (await server.transformRequest('virtual:stylebook'))?.code ?? '';
  } finally {
    await server.close();
  }
}

describe('virtual:stylebook', () => {
  test('is written for the demo, which has no pages of its own', async () => {
    const code = await virtualModule(path.resolve(import.meta.dirname, '../../../demo'));
    expect(code).toContain('export const manifest');
    expect(code).toContain('button.stories.tsx');
    expect(code).toContain('const pages = {}');
  });

  test('is written for a project with nothing in it yet', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'empty-'));
    const code = await virtualModule(root);
    expect(code).toContain('const components = {}');
    expect(code).toContain('const pages = {}');
    fs.rmSync(root, { recursive: true });
  });
});
