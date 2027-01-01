// @vitest-environment node
import fs from 'node:fs';
import http from 'node:http';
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

describe('the examples and stories of Astro components', () => {
  const root = path.resolve(import.meta.dirname, '../../../examples/astro');
  const code = async (options: Parameters<typeof stylebook>[0], ssr = true) => {
    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [stylebook({ root, ...options })],
      server: { middlewareMode: true, ws: false },
      optimizeDeps: { noDiscovery: true },
    });
    try {
      return (await server.transformRequest('virtual:stylebook', { ssr }))?.code ?? '';
    } finally {
      await server.close();
    }
  };
  const example = 'steps-demo.astro": () =>';
  const stories = 'Callout.stories.ts": () =>';

  test('are loaded by a server that draws stories, and by no other', async () => {
    expect(await code({ page: '/stylebook', storyPage: '/_stylebook/story' })).toContain(example);
    expect(await code({ page: '/stylebook', storyPage: '/_stylebook/story' })).toContain(stories);
    expect(await code({ page: true })).not.toContain(example);
    expect(await code({ page: true })).not.toContain(stories);
  });

  test("are not named in the browser's code, where Astro would not reload for an edit", async () => {
    const browser = await code({ page: '/stylebook', storyPage: '/_stylebook/story' }, false);
    expect(browser).toContain('export const manifest');
    expect(browser).not.toContain(example);
    expect(browser).not.toContain(stories);
    // the stories it draws itself
    expect(browser).toContain('PlanCard.stories.tsx": () =>');
  });
});

describe('the dependencies Vite bundles at the start', () => {
  test('have React for the page under a path, for a site with no React of its own', async () => {
    const root = path.resolve(import.meta.dirname, '../../../examples/astro');
    const included = async (page?: string) => {
      const server = await createServer({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [stylebook({ root, page })],
        server: { middlewareMode: true, ws: false },
        optimizeDeps: { noDiscovery: true },
      });
      const { include } = server.config.optimizeDeps;
      await server.close();
      return include ?? [];
    };
    expect(await included('/stylebook')).toContain('react/jsx-runtime');
    expect(await included()).not.toContain('react/jsx-runtime');
  });

  test('are found from the stock stories the project can load, and no others', async () => {
    // the Astro example has nine of the stock components
    const root = path.resolve(import.meta.dirname, '../../../examples/astro');
    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [stylebook({ root })],
      server: { middlewareMode: true, ws: false },
      optimizeDeps: { noDiscovery: true },
    });
    const entries = [server.config.optimizeDeps.entries ?? []].flat();
    await server.close();
    const stock = entries.filter(entry => entry.includes('stories/base/'));
    expect(stock).toHaveLength(9);
    expect(stock.some(entry => entry.endsWith('stories/base/button.stories.tsx'))).toBe(true);
    expect(stock.some(entry => entry.endsWith('stories/base/chart.stories.tsx'))).toBe(false);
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

describe('the page under a path', () => {
  // a dev server with a site of its own at the other addresses, as Astro's is
  async function serve(run: (address: string, entry: () => Promise<string>) => Promise<void>) {
    const root = path.resolve(import.meta.dirname, '../../../examples/astro');
    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [stylebook({ root, page: '/stylebook', storyPage: '/_stylebook/story' })],
      server: { middlewareMode: true, ws: false },
      optimizeDeps: { noDiscovery: true },
    });
    const listener = http.createServer(server.middlewares);
    await new Promise<void>(done => listener.listen(0, '127.0.0.1', done));
    const { port } = listener.address() as { port: number };
    try {
      await run(
        `http://127.0.0.1:${String(port)}`,
        async () => (await server.transformRequest('virtual:stylebook/entry'))?.code ?? ''
      );
    } finally {
      listener.close();
      await server.close();
    }
  }
  const page = async (address: string) =>
    (await fetch(address, { headers: { accept: 'text/html' } })).text();
  // the stylebook's page, and no other, has the place its component is drawn in
  const ROOT = '<div id="root"></div>';

  test('is served at the path and under it, with the path as its base', async () => {
    await serve(async (address, entry) => {
      for (const at of ['/stylebook', '/stylebook/components/layout', '/stylebook?x=1']) {
        expect(await page(address + at)).toContain(ROOT);
      }
      expect(await entry()).toContain('basePath: "/stylebook"');
      expect(await entry()).toContain('storyPage: "/_stylebook/story"');
    });
  });

  test('leaves every other address to the site', async () => {
    await serve(async address => {
      for (const at of ['/', '/about', '/stylebooks']) {
        expect(await page(address + at)).not.toContain(ROOT);
      }
    });
  });
});
