// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { build, createServer } from 'vite';
import { scan } from './scan/index.ts';
import { STATIC_PAGE, staticRoutes, stylebook } from './vite.ts';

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

describe('a static build', () => {
  const example = path.resolve(import.meta.dirname, '../../../examples/next');

  test('has an address for every page of the stylebook', async () => {
    const manifest = await scan(example);
    expect(staticRoutes(manifest)).toEqual([
      '/',
      '/components/actions-and-forms',
      '/components/data-display',
      '/components/layout',
      '/patterns',
      '/typography',
      '/icons',
      '/colors',
      '/colors/tailwind',
      '/colors/tokens',
      '/theme',
    ]);
    expect(
      staticRoutes({
        ...manifest,
        patterns: [],
        colors: [],
        pages: [{ slug: 'voice', label: 'Voice', file: 'Voice.tsx' }],
      })
    ).toEqual([
      '/',
      '/components/actions-and-forms',
      '/components/data-display',
      '/components/layout',
      '/typography',
      '/icons',
      '/theme',
      '/pages/voice',
    ]);
  });

  test("writes the page at each of them, and for an address the host doesn't know", async () => {
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'static-'));
    await build({
      root: example,
      configFile: false,
      logLevel: 'silent',
      base: '/docs/',
      plugins: [react(), stylebook({ root: example, page: true })],
      resolve: { tsconfigPaths: true, dedupe: ['react', 'react-dom'] },
      build: {
        outDir,
        emptyOutDir: true,
        rollupOptions: { input: path.join(example, STATIC_PAGE) },
      },
    });
    const pages = ['index.html', 'components/layout/index.html', 'patterns/index.html', '404.html'];
    for (const page of pages) {
      const html = fs.readFileSync(path.join(outDir, page), 'utf8');
      // the scripts and styles are named from the address it is built for
      expect(html).toMatch(/src="\/docs\/assets\/[^"]+\.js"/);
    }
    expect(fs.existsSync(path.join(outDir, STATIC_PAGE))).toBe(false);
    fs.rmSync(outDir, { recursive: true });
  }, 60_000);
});
