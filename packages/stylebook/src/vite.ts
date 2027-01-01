import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv, type Plugin, type PluginOption, type ViteDevServer } from 'vite';
import type { Manifest } from './manifest.ts';
import { categoryHref, colorPageHref, pageHref } from './ui/nav.ts';
import {
  loadConfig,
  resolveConfig,
  type ResolvedConfig,
  type StylebookConfig,
} from './scan/config.ts';
import { scanResolved } from './scan/index.ts';
import { restoreScript } from './ui/panel.ts';

// the stylebook as a Vite plugin: it scans the project, and serves what it found as a module
// (virtual:stylebook) beside loaders the bundler can follow, written from the config. The
// standalone server is this plugin and a page (cli.ts), and a project with a Vite app of its
// own can use the plugin and mount <Stylebook> where it likes.

const MODULE = 'virtual:stylebook';
const ENTRY = 'virtual:stylebook/entry';
const resolved = (id: string) => `\0${id}`;

// run from source (this repository) the files end .ts, and built they end .js
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FROM_SOURCE = import.meta.url.endsWith('.ts');
const UI = path.join(HERE, FROM_SOURCE ? 'index.ts' : 'index.js');
const STYLES = path.join(HERE, FROM_SOURCE ? 'ui/styles.css' : 'styles.css');
const SHIMS = path.join(HERE, 'standalone');

export interface StylebookPluginOptions {
  // the project's folder. Default: Vite's root
  root?: string;
  // the config, in place of the project's stylebook.config.ts
  config?: StylebookConfig;
  // serve the stylebook's own page. true serves it at every address, as the standalone server
  // does. A path ('/stylebook') serves it at that address and the ones under it, on a dev
  // server that has a site of its own at the others. Without it the plugin only provides
  // virtual:stylebook
  page?: boolean | string;
  // the address of a page on the site's server that draws one story, for the stories only a
  // server can draw: the stylebook's page is told of it
  storyPage?: string;
}

const posix = (file: string) => file.split(path.sep).join('/');
// a file outside the project, as an import names it: the dev server's own address for a file
// by its place on disk, and in a build that place itself
const fsPath = (file: string, building = false) =>
  building ? posix(file) : `/@fs/${posix(file).replace(/^\//, '')}`;

// the page a static build is made from. It is no file: the plugin answers for it
export const STATIC_PAGE = 'stylebook.html';

// every address of a project's stylebook, for a static build to have a page at each: a host
// that only serves files then answers a link to any of them, and a reload
export function staticRoutes(manifest: Manifest): string[] {
  return [
    '/',
    ...manifest.categories.map(categoryHref),
    ...(manifest.patterns.length > 0 ? ['/patterns'] : []),
    '/typography',
    '/icons',
    ...(manifest.colors.length > 0 ? ['/colors', ...manifest.colors.map(colorPageHref)] : []),
    '/theme',
    ...manifest.pages.map(pageHref),
  ];
}
const glob = (dirs: string[], pattern: string, but: string[] = []) =>
  JSON.stringify([
    ...dirs.map(dir => `/${dir}/**/${pattern}`),
    '!**/node_modules/**',
    ...but.map(file => `!/${file}`),
  ]);

// an import of each of a list of files, by its path. Vite refuses a list with nothing in it
const globOf = (files: string[]) =>
  files.length > 0 ? `import.meta.glob(${JSON.stringify(files)})` : '{}';

// the components' own files, for the ones whose variants the stylebook generates
const componentFiles = (manifest: Manifest) => [
  ...new Set(
    manifest.categories.flatMap(category =>
      category.components
        .filter(component => component.variants.length > 0)
        .map(component => `/${component.file}`)
    )
  ),
];

// the package's stories the manifest uses, each by the name the manifest gives it and its place
// on disk: the ones for stock components the project has and has written no stories for
const stockFiles = (config: ResolvedConfig, manifest: Manifest) =>
  manifest.categories
    .flatMap(category => category.components)
    .filter(component => component.stock && component.path && config.stockStories)
    .map(component => ({
      name: component.path ?? '',
      file: path.join(config.stockStories?.dir ?? '', path.posix.basename(component.path ?? '')),
    }));

// an import of each of them
const stockImports = (config: ResolvedConfig, manifest: Manifest, building: boolean) =>
  stockFiles(config, manifest)
    .map(
      ({ name, file }) =>
        `${JSON.stringify(name)}: () => import(${JSON.stringify(fsPath(file, building))})`
    )
    .join(',\n  ');

// the examples of Astro components that are stories by themselves
const exampleFiles = (manifest: Manifest) =>
  manifest.categories
    .flatMap(category => category.components)
    .flatMap(component => component.stories)
    .flatMap(story => (story.file ? [`/${story.file}`] : []));

// the stories files of Astro components
const astroStories = (manifest: Manifest) =>
  manifest.categories
    .flatMap(category => category.components)
    .flatMap(({ renderer, path: file }) =>
      renderer === 'astro' && file && !file.endsWith('.astro') ? [file] : []
    );

// virtual:stylebook: the project's styles, the manifest, and the loaders. What only a server
// that draws stories can load, the examples and the stories of Astro components, is left out of
// any other: Astro doesn't reload the page for an edit to a file that the browser's code names
function moduleCode(
  config: ResolvedConfig,
  manifest: Manifest,
  building: boolean,
  drawsStories: boolean
) {
  const families = config.icons.families
    .map(family => `${JSON.stringify(family.id)}: () => import(${JSON.stringify(family.package)})`)
    .join(',\n  ');
  return `${config.css.map(file => `import ${JSON.stringify(`/${file}`)};`).join('\n')}
${config.setup ? `import * as setup from ${JSON.stringify(`/${config.setup}`)};` : 'const setup = {};'}

export const manifest = ${JSON.stringify(manifest)};

const stories = import.meta.glob(${glob(config.stories, '*.stories.{tsx,jsx,ts,js}', drawsStories ? [] : astroStories(manifest))});
// the package's own stories, for the stock components shown with them: each by the name the
// manifest gives it
const stockStories = {
  ${stockImports(config, manifest, building)}
};
const patterns = import.meta.glob(${glob(config.patterns, '*.pattern.{tsx,jsx}')});
const components = ${globOf(componentFiles(manifest))};
const examples = ${globOf(drawsStories ? exampleFiles(manifest) : [])};
const customIcons = import.meta.glob(${JSON.stringify(`/${config.icons.dir}/*.{tsx,jsx}`)});
const pages = ${globOf(manifest.pages.map(page => `/${page.file}`))};
const families = {
  ${families}
};

const load = (files, file) =>
  files['/' + file]?.() ?? Promise.reject(new Error(file + ' is not a file the stylebook bundles'));

export const loaders = {
  stories: file => stockStories[file]?.() ?? load(stories, file),
  component: file => load(components, file),
  example: file => load(examples, file),
  pattern: file => load(patterns, file),
  // a package's exports, or the project's own icons by their files' names: the export of that
  // name, or the default one
  icons: async group => {
    if (!group.custom) return (await families[group.id]?.()) ?? {};
    const icons = {};
    await Promise.all(
      Object.entries(customIcons).map(async ([file, importIcon]) => {
        const name = file.split('/').pop().replace(/\\.[jt]sx$/, '');
        if (name.includes('.')) return;
        const exports = await importIcon();
        icons[name] = exports[name] ?? exports.default;
      })
    );
    return icons;
  },
  page: file => load(pages, file),
};

export const Wrapper = setup.Wrapper;
`;
}

// the standalone page's script: the stylebook's own styles and the one component
// basePath is where a static build is served from, when that isn't the root of its site
const entryCode = (
  building: boolean,
  basePath: string,
  storyPage?: string
) => `import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import ${JSON.stringify(fsPath(STYLES, building))};
import { Stylebook } from ${JSON.stringify(fsPath(UI, building))};
import { manifest, loaders, Wrapper } from ${JSON.stringify(MODULE)};

createRoot(document.getElementById('root')).render(
  createElement(Stylebook, { manifest, loaders, wrapper: Wrapper, basePath: ${JSON.stringify(basePath)}, storyPage: ${JSON.stringify(storyPage)} })
);
`;

const pageHtml = (config: ResolvedConfig) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>${config.title}</title>
    <script>${restoreScript(config.theme)}</script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module">import ${JSON.stringify(ENTRY)};</script>
  </body>
</html>
`;

// what a Next.js app's components import that only Next can give, as the plainest thing that
// renders: a link is an <a>, an image an <img>, and the router's hooks answer for one page.
// Enough to look at a component, not to run the app
const NEXT_SHIMS: Record<string, string> = {
  'next/link': 'next-link.tsx',
  'next/image': 'next-image.tsx',
  'next/navigation': 'next-navigation.ts',
  'server-only': 'empty.ts',
  'client-only': 'empty.ts',
};

// what the stylebook's page imports of React
const REACT = ['react', 'react/jsx-runtime', 'react-dom/client'];

export function stylebook(options: StylebookPluginOptions = {}): Plugin {
  let config: ResolvedConfig;
  let manifest: Manifest | undefined;
  let server: ViteDevServer | undefined;
  // a build, and the address it is for: '/docs/stylebook' where the site serves it from there
  let building = false;
  let basePath = '';
  // the address the page is served under, where it shares a dev server with a site
  const under = typeof options.page === 'string' ? options.page.replace(/\/+$/, '') : undefined;
  const staticPage = () => path.join(config.root, STATIC_PAGE);
  const shim = (file: string) =>
    path.join(SHIMS, FROM_SOURCE ? file : file.replace(/\.tsx?$/, '.js'));

  const rescan = async () => {
    const before = JSON.stringify(manifest);
    manifest = await scanResolved(config);
    return JSON.stringify(manifest) !== before;
  };

  return {
    name: 'stylebook',
    async config(user, { command }) {
      const root = path.resolve(options.root ?? user.root ?? '.');
      config = resolveConfig(root, options.config ?? (await loadConfig(root)));
      // the stories and patterns are where the project's dependencies come in, and nothing
      // names them until a page asks: point Vite at them, so it bundles the dependencies once
      // at the start and not again each time a page finds a new one
      await rescan();
      const entries = [
        ...config.stories.map(dir => `${dir}/**/*.stories.{tsx,jsx,ts,js}`),
        ...config.patterns.map(dir => `${dir}/**/*.pattern.{tsx,jsx}`),
        ...config.pages.map(page => page.file),
        // and the package's stories that stand in for the ones the project hasn't written.
        // Only those: the rest import components the project doesn't have, and one import
        // Vite can't follow stops it bundling any dependency at the start
        ...(manifest ? stockFiles(config, manifest).map(({ file }) => posix(file)) : []),
      ];
      building = command === 'build';
      // under a site's own address nothing of the site is changed: the stand-ins below are for
      // a project whose code only Next.js can run, shown by a server of the stylebook's own
      if (options.page !== true) {
        // the stylebook's own page runs on React, which is CommonJS: a browser can load it only
        // once Vite has bundled it. A site's React integration sees to that, and a site with no
        // React of its own has none
        const include = options.page ? REACT : [];
        return { optimizeDeps: { entries, include } };
      }
      // the stand-ins take the names before anything else resolves them: where the project
      // has Next installed, Vite would otherwise bundle the real module, which doesn't run
      // outside Next
      // and a Next app's code reads process.env, which Next writes in as it builds: NODE_ENV,
      // and the NEXT_PUBLIC_ variables of the project's .env files. A browser has no process
      const mode = building ? 'production' : 'development';
      const env = { NODE_ENV: mode, ...loadEnv(mode, root, 'NEXT_PUBLIC_') };
      return {
        define: { 'process.env': JSON.stringify(env) },
        optimizeDeps: { entries, exclude: Object.keys(NEXT_SHIMS) },
        resolve: {
          alias: Object.entries(NEXT_SHIMS).map(([name, file]) => ({
            find: new RegExp(`^${name}$`),
            replacement: shim(file),
          })),
        },
      };
    },
    resolveId: {
      // before Vite's own resolver, which would read one of the package's stories by the
      // tsconfig nearest to it and not the project's
      order: 'pre',
      async handler(id, importer) {
        if (id === MODULE || id === ENTRY) return resolved(id);
        if (options.page && path.resolve(id) === staticPage()) return staticPage();
        // one of the package's stories names the project's files by the alias
        // (@/components/ui/button) and its packages by name. Both are the project's to find, so
        // they are resolved as the project would: the alias to its folder, and a package from
        // the project's root
        const stock = config.stockStories?.dir;
        if (!stock || !importer || !posix(importer).startsWith(`${posix(stock)}/`))
          return undefined;
        if (id.startsWith('.') || path.isAbsolute(id) || id.startsWith('\0')) return undefined;
        const from = path.join(config.root, 'index.html');
        if (id.startsWith(config.alias)) {
          const file = path.join(config.root, config.aliasDir, id.slice(config.alias.length));
          return this.resolve(file, from, { skipSelf: true });
        }
        return this.resolve(id, from, { skipSelf: true });
      },
    },
    async load(id, request) {
      if (id === resolved(ENTRY)) return entryCode(building, basePath, options.storyPage);
      if (options.page && id === staticPage()) return pageHtml(config);
      if (id !== resolved(MODULE)) return undefined;
      if (!manifest) await rescan();
      return moduleCode(
        config,
        manifest as Manifest,
        building,
        !!options.storyPage && !!request?.ssr
      );
    },
    configResolved(resolvedConfig) {
      basePath = under ?? resolvedConfig.base.replace(/\/+$/, '');
    },
    // a static build writes its one page at every address the stylebook has, and as the
    // host's page for an address it doesn't know
    writeBundle(output) {
      if (!options.page || !building || !output.dir || !manifest) return;
      const built = path.join(output.dir, STATIC_PAGE);
      if (!fs.existsSync(built)) return;
      const html = fs.readFileSync(built, 'utf8');
      for (const route of staticRoutes(manifest)) {
        const file = path.join(output.dir, route, 'index.html');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, html);
      }
      fs.writeFileSync(path.join(output.dir, '404.html'), html);
      fs.rmSync(built);
    },
    configureServer(dev) {
      server = dev;
      // a file added, removed or changed may change what the stylebook lists (a new story, a
      // new icon in use, a token): scan again once the changes settle, and reload if it does
      let timer: ReturnType<typeof setTimeout> | undefined;
      const onChange = (file: string) => {
        if (file.includes('node_modules') || !file.startsWith(config.root)) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          void (async () => {
            if (path.basename(file).startsWith('stylebook.config.')) {
              config = resolveConfig(
                config.root,
                options.config ?? (await loadConfig(config.root))
              );
            }
            if (!manifest || !(await rescan())) return;
            const module = server?.moduleGraph.getModuleById(resolved(MODULE));
            if (module) server?.moduleGraph.invalidateModule(module);
            server?.ws.send({ type: 'full-reload' });
          })();
        }, 150);
      };
      dev.watcher.on('add', onChange).on('unlink', onChange).on('change', onChange);

      if (!options.page) return undefined;
      const servePage = (
        request: { url?: string },
        response: {
          statusCode: number;
          setHeader: (name: string, value: string) => void;
          end: (body: string) => void;
        },
        next: (error?: unknown) => void
      ) => {
        dev
          .transformIndexHtml(request.url ?? '/', pageHtml(config))
          .then(html => {
            response.statusCode = 200;
            response.setHeader('Content-Type', 'text/html');
            response.end(html);
          })
          .catch(next);
      };
      const wantsPage = (request: { method?: string; headers: { accept?: string } }) =>
        request.method === 'GET' && (request.headers.accept ?? '').includes('text/html');
      // under a path, before the site's own pages: the site answers every other address,
      // and would answer these with its 404
      if (under !== undefined) {
        dev.middlewares.use((request, response, next) => {
          const address = (request.url ?? '/').split(/[?#]/)[0];
          const within = address === under || address.startsWith(`${under}/`);
          if (!within || !wantsPage(request)) return next();
          servePage(request, response, next);
        });
        return undefined;
      }
      // after Vite's own middleware, so a module or a file is served first: any other address
      // is a page of the stylebook
      return () => {
        dev.middlewares.use((request, response, next) => {
          if (!wantsPage(request)) return next();
          servePage(request, response, next);
        });
      };
    },
  };
}

// the Vite plugins a project's styles need, where it has them: Tailwind's, if the project can
// resolve it. A project that runs Tailwind through PostCSS needs nothing here, since Vite reads
// its postcss.config itself
export async function projectPlugins(root: string): Promise<PluginOption[]> {
  try {
    const resolvedPath = createRequire(path.join(root, 'package.json')).resolve(
      '@tailwindcss/vite'
    );
    const tailwind = (await import(resolvedPath)) as { default: () => PluginOption };
    return [tailwind.default()];
  } catch {
    return [];
  }
}

// the package's own folder: the page is served files from it, the stylebook's own and the stories
// it ships
export const LIBRARY_DIR = path.dirname(HERE);
