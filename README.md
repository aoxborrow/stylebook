# Showcase

See a whole design system at once: every component's stories on one page per category, the
patterns they make together, the type, the icons, the colors and the rest of the theme. It is for judging a theme on
many components while a site is being made, and for keeping new components consistent with the
old ones.

It reads the stories files Storybook reads, without Storybook. It is not a Storybook
replacement: there are no controls, no addons and no docs pages.

The name is a working one. [docs/research.md](docs/research.md) has the similar tools and the
names looked at.

## Run the demo

Needs Node 24 or later.

```bash
yarn install
yarn standalone
```

That opens the showcase of the project in `demo/` at http://localhost:6100: all 64 stock shadcn
components, and the two boards shadcn/create shows a theme on, under shadcn's stock theme. The
demo has no stories of its own: every story it shows is one the package ships
([Stock stories](#stock-stories)). The panel's switch changes light and dark.

## What it shows

| View       | What is on it                                                                                                                         | Where it comes from                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Components | Every component that has stories, by category, with a page for each category. Under its stories, each component's variants, generated | `<Component>.stories.tsx` files, and the `cva` in the component's own file |
| Patterns   | Components in use together, at the page's full width                                                                                  | `<Name>.pattern.tsx` files                                                 |
| Typography | The type scale, weights, families, tracking and text colors                                                                           | Tailwind's classes, and the config                                         |
| Icons      | The project's own icons, and the icons of each package that the code imports                                                          | The icons folder, and the imports                                          |
| Colors     | Tailwind's palettes, the project's own, and the theme's color tokens light and dark                                                   | Tailwind, and the theme's CSS file                                         |
| Theme      | The radii, the shadows and the spacing on one page: a small example of each, and every step with what the page works it out to        | The theme's CSS file                                                       |

Everything shown has its path in the code under it, with a copy button. The panel has a search
over all of it (press `/`). The frame is white, black and neutral grays in the system's fonts,
so it looks the same on any site.

## How it works

Three parts, in `packages/showcase/src`:

- **The scanner** (`scan/`) reads a project's files as text and returns a manifest: plain data
  that says what there is. It runs nothing and loads no component. It needs Node and nothing
  else.
- **The component** (`ui/`, exported as `<Showcase>`) draws the manifest. It is React and
  nothing else: no Next.js, no router, no icon package. Its styles are built ahead of time with
  a prefix (`sc:`), so it needs no Tailwind in the site and can't meet the site's classes.
- **The loaders** bring a project's code to the component: a stories file, a component's own
  file, a pattern, a group of icons. A bundler has to see an `import()` written out to make a chunk of each file, so the
  loaders are written where the bundler is: by the Vite plugin for the standalone server, or by
  hand in a site.

## Use it in a project

The package is `@aoxborrow/showcase`. It is not published yet.

### Standalone

```bash
showcase              # the project in this folder, on http://localhost:6100
showcase path/to/app  # another folder
showcase check        # the rules below; exits 1 if one is broken
```

The standalone server is Vite with one plugin. It uses the project's own Tailwind (the Vite
plugin if the project has it, or else its PostCSS config) and its `tsconfig.json` paths, and it
loads the CSS files the config names. It writes nothing into the project but Vite's cache
(`node_modules/.showcase`, or `--cache-dir`).

A component that imports `next/link`, `next/image` or `next/navigation` gets a plain stand-in
there. Only the image one has been tried, on three stories, and none against a real site.

### On a route of a Next.js app

`examples/next` is the least a site needs: a page that scans on the server, and a client part
with the loaders and the site's router.

```bash
yarn example:next
```

```tsx
// app/showcase/[[...path]]/page.tsx
import '@aoxborrow/showcase/styles.css';
import { scan } from '@aoxborrow/showcase/scan';
import { ShowcaseClient } from './client';

export default async function ShowcasePage() {
  return <ShowcaseClient manifest={await scan(process.cwd())} />;
}
```

```tsx
// app/showcase/[[...path]]/client.tsx
'use client';
import { usePathname, useRouter } from 'next/navigation';
import { Showcase, type Loaders, type Manifest } from '@aoxborrow/showcase';

const loaders: Loaders = {
  stories: file => import(`../../../components/${file.slice(11, -12)}.stories.tsx`),
  component: file => import(`../../../components/${file.slice(11, -4)}.tsx`),
  pattern: file => import(`../../../patterns/${file.slice(9, -12)}.pattern.tsx`),
};

export function ShowcaseClient({ manifest }: { manifest: Manifest }) {
  const router = useRouter();
  return (
    <Showcase
      manifest={manifest}
      loaders={loaders}
      basePath="/showcase"
      pathname={usePathname()}
      navigate={router.push}
    />
  );
}
```

Keeping the route out of a production build is the site's job, as it is today in the two sites
(`page.dev.tsx`).

### In a Vite app

`showcase()` from `@aoxborrow/showcase/vite` provides `virtual:showcase`, which exports
`manifest`, `loaders` and `Wrapper`. Mount `<Showcase>` with them on any route.

## What a project writes

- **Stories** for the stock components need not be written: the package's stand in
  ([Stock stories](#stock-stories)). A project's own are Component Story Format 3, beside the
  component:
  `components/ui/button.stories.tsx`. The title names the category: `'Actions and forms/Button'`.
  Take `Meta` and `StoryObj` from Storybook, or from `@aoxborrow/showcase/csf` and have no
  Storybook at all. A story may use Storybook's helpers (`fn`, `action`, `expect`, `userEvent`)
  where Storybook is installed: they load and work outside it. Its `play` function is not run,
  so the story shows as it first renders. A story tagged `'!dev'`, which Storybook keeps out of
  its sidebar, is left out here too: such stories are tests. A story's `layout` parameter of
  `padded` or `fullscreen` gives it the page's width.
- **Variants** need nothing written. Where a component's file has a `cva` with variants, the
  showcase draws them under the component's stories: a row for each variant with every value
  of it, and a grid of every pair of the first two. See [Generated variants](#generated-variants).
- **Patterns** are files named `<Name>.pattern.tsx` under `patterns/`, whose default export is
  the component. A pattern may use any markup around the components it shows.
- **Icons** of the project's own are a component a file in `components/icons`.
- **The theme** is the CSS file shadcn's `components.json` names. Two shapes are read: shadcn's
  (`:root`, `.dark` and `@theme inline`) and Tailwind's own (`--color-*` in `@theme`). Beside
  the colors, the theme page reads `--radius` and the `--radius-*` steps, the `--shadow-*`
  steps and `--spacing`, with the line each is set on. A step the file leaves alone is shown as
  Tailwind's default.

A project with a `components.json` needs no config. One that keeps its code under `src` is
found by the `@/*` path in its `tsconfig.json`. Otherwise, or to change a default, write
`showcase.config.ts` at the project's root:

```ts
import type { ShowcaseConfig } from '@aoxborrow/showcase/scan';

const config: ShowcaseConfig = {
  title: 'Showcase',
  stories: ['components'], // folders searched for stories files
  patterns: ['patterns'], // folders searched for patterns
  stock: 'components/ui', // the stock components' folder
  categories: ['Layout', 'Content'], // the order the categories are listed in
  variants: true, // draw each component's cva variants
  stockStories: true, // use the package's stories where a stock component has none
  icons: { dir: 'components/icons' },
  colors: { theme: 'app/theme.css', palettes: 'tailwind.colors.js' },
  typography: {
    sample: 'Every finding comes with the request that proves it',
    sizes: [{ name: 'text-display', className: 'text-display font-heading' }],
    families: [{ name: 'font-heading', className: 'font-heading text-2xl' }],
  },
  css: ['app/globals.css'], // standalone: the CSS files to load
  setup: 'showcase.setup.tsx', // standalone: a module that exports Wrapper, for providers
  theme: 'dark', // standalone: the theme a first visit opens in
};

export default config;
```

The typography page sets its samples in Tailwind's classes, and the theme page draws each
radius and shadow with the class that uses it (`rounded-lg`, `shadow-md`). The project's CSS has
to hold those classes. Import `@aoxborrow/showcase/specimens.css` in the CSS the showcase loads
to have them.

The theme page's examples (a card with a field and buttons, a menu over a card, a form) are
plain boxes in the showcase's own grays, not the project's components. Each takes only the
scale it is about from the project, so it works before the project has any components, and it
shows which class each part uses.

## Stock stories

The package ships stories for shadcn's stock components: 64 files, 446 stories, in
`packages/showcase/stories/base`. A project doesn't copy them. The scanner looks beside each
component first, and where a stock component has no stories file of its own, the package's
stand in. So a project that has only installed its shadcn components already has every one of
them in its showcase.

- **A project's own stories win.** Write `components/ui/button.stories.tsx` and the package's
  button stories are no longer used. To change one of the package's, copy it from
  `node_modules/@aoxborrow/showcase/stories/base` beside the component and edit it there.
- **They are for the Base UI components only**: a project whose `components.json` has a style
  that starts `base-`. There are none for the Radix ones yet.
- **A story is used only where the project has everything it imports**: the other components it
  shows (the card's stories also draw a button), and the packages (`lucide-react`,
  `recharts`). Otherwise that component is left out.
- **Its path in the showcase** is the name it is imported by,
  `@aoxborrow/showcase/stories/base/button.stories.tsx:22`.
- **To turn them off**, set `stockStories: false` in the config.
- **In a site with its own loaders**, the `stories` loader is also asked for these, by that
  name. This is only wired up and tried in the standalone server.

The stories import the project's files by `@/` (`@/components/ui/button`), which the standalone
server finds in the project whatever the alias really is there. They were written against the
components as the shadcn CLI wrote them on 24 December 2026, so a component a project has
restyled or changed may not fit its stock story. Give it a story of its own.

## Generated variants

The scanner reads each `cva()` call from the component's file as text: the variants, their
values in the order they are written, and the defaults. It gives the set to the exported
component of that file that calls it. Nothing is run to find them.

```tsx
const badgeVariants = cva('inline-flex rounded-full', {
  variants: { tone: { neutral: '...', accent: '...' } },
  defaultVariants: { tone: 'neutral' },
});

export function Badge({ tone, className, ...props }) {
  return <span className={badgeVariants({ tone, className })} {...props} />;
}
```

That is enough for a "Badge variants" story with a `neutral` and an `accent` badge, each under
its name, and the path and line of the `cva` to copy.

- **What goes inside the component** is its own name, or the text of a `@sample` tag in its
  file. A size named `icon` or `icon-…` gets a `+`, since text would spill out of it.
- **A component with no stories file** is listed when its file carries a `@showcase` tag, in a
  line comment or a block:

  ```tsx
  // @showcase Labels/Status badge
  // @sample Fixed
  ```

  The tag is a title, as a stories file would give it. With no slash it is the category, and
  the component names it. A tagged component with no `cva` is drawn once.

- **A generated story that can't be drawn is left off the page.** A part that needs its parent
  around it throws, and one placed against its parent draws nothing. Nobody wrote the story, so
  there is nothing to fix. A component listed by a tag shows its error, since its file asked.
  In the demo 17 of the 20 sets draw, and the other three are `TabsList`, `SidebarMenuButton`
  and `BubbleReactions`.
- **To turn them off**, set `variants: false` in the config, or `parameters: { variants: false }`
  in one stories file's default export.
- **The site's loaders need a `component` entry** to bring the component's own file. Without
  it no variants are drawn. The Vite plugin writes it.

The reading follows the shape `cva` and shadcn's components are written in: a `const`, an
object literal, a function at the top of the file. A `cva` built another way (variants spread
from another object, a call inside a function) is not found.

## The rules it checks

`showcase check`, or `check()` from `@aoxborrow/showcase/checks` in a test:

- **No orphans.** A component the showcase lists (by its stories, or by a `@showcase` tag) that
  only its stories, tests and patterns import is an error. The stock components are exempt.
- **Every stock component has stories**, its own or the package's.
- **Every stories file has a title of its own, with a category.**

`demo/stories.test.tsx` is the test a project copies: it renders every story and runs the
checks.

## The repository

| Folder                      | What it is                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| `packages/showcase`         | The library                                                                                            |
| `packages/showcase/stories` | The stories the package ships for shadcn's stock components                                            |
| `demo`                      | A barebones project for the standalone server: stock shadcn and two boards, with no stories of its own |
| `examples/next`             | The showcase on a route of a Next.js app                                                               |
| `docs/research.md`          | Similar tools, and the names looked at                                                                 |

```bash
yarn standalone      # the demo, from the library's source
yarn example:next    # build the library, then the Next.js example on http://localhost:6200
yarn build           # the library, to packages/showcase/dist
yarn test            # the library's tests, and every story of the demo
yarn check           # the rules, on the demo
yarn lint            # types and formatting
```

The frame's icons are copied from Lucide by `yarn workspace @aoxborrow/showcase icons`. Its
classes all carry the `sc:` prefix: write `sc:flex`, never `flex`, in `packages/showcase/src/ui`.

## Where it came from, and what is different

The code started as the `/showcase` route of two Next.js sites, Visitor and dns-tools. Neither
uses this library yet. Compared with those copies:

- **Nothing here imports Next.js.** Links, the current page and the theme switch were Next's
  and `next-themes`'. The component now has a small router and theme switch of its own, and
  takes the site's in props.
- **Every page renders in the browser.** The patterns, icons and colors pages were server
  components. A pattern that needs the server (an async component, a database read) no longer
  works.
- **Patterns are a flat list.** dns-tools also lists its UI catalog's patterns in groups, from
  a registry of its own. That stays in dns-tools, as does its own Bento. A group of patterns
  here is a pattern file.
- **A wrapper replaces the layout's providers.** dns-tools wraps the showcase to hide its JSON
  panels, and its test wraps each story in a query client. Here that is the `wrapper` prop, or
  `setup` in the config, and a project's own test.
- **The typography page is data.** Each site had a page of its own classes. The scale, weights
  and tracking are now built in, and a site's extra sizes and families go in the config.
  dns-tools' prose samples are not covered: write them as a pattern.
- **Both theme shapes are read**, where each site read only its own.
- **A story's id** follows dns-tools' version, which matches the index Storybook builds
  (`Ipv6` ends `ipv-6`).
- **Not brought over:** Storybook's own config, the shadcn add and restyle scripts, and
  dns-tools' sample MDX helper. They are the sites' tooling, not the showcase's.

## Not built yet

- A static build of the standalone showcase, to deploy it as a preview.
- More from the component itself. The two tags and the `cva` variants are built. Not built:
  variants from a prop's union type where there is no `cva` (shadcn's `Card` and `Avatar`
  sizes), a way to name the parent a part needs, and examples written in a doc comment.
  [docs/research.md](docs/research.md#stories-defined-in-the-component) has the thinking.
- Stock stories for the Radix components, and a command to copy one into the project.
- Stock stories on a route of a Next.js app: the loader there has to import them from the
  package, which is untried.
- The tab's title under Next.js: Next's metadata wins over the one the component sets.
- ESLint. Types, tests and Prettier run.

## Credits

The two boards in `demo/patterns/shadcn` are shadcn's, under its license
(`demo/patterns/shadcn/LICENSE.md`). The stock components in `demo/components/ui` are as the
shadcn CLI wrote them. The frame's icons are Lucide's (ISC License). Some of the sample text in
the demo's stories is shadcn's own example text, by way of
[lloydrichards/shadcn-storybook-registry](https://github.com/lloydrichards/shadcn-storybook-registry)
(MIT License).
