# Stylebook

[![npm version](https://img.shields.io/npm/v/@aoxborrow/stylebook.svg)](https://www.npmjs.com/package/@aoxborrow/stylebook)
[![CI](https://github.com/aoxborrow/stylebook/actions/workflows/ci.yml/badge.svg)](https://github.com/aoxborrow/stylebook/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D24-brightgreen.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue.svg)](https://www.typescriptlang.org)
[![Sponsor](https://img.shields.io/badge/Sponsor-%E2%9D%A4-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/aoxborrow)

See a whole design system at once: every component's stories on one page per category, the
patterns they make together, the type, the icons, the colors and the rest of the theme. It is
for judging a theme on many components while a site is being made, and for keeping new
components consistent with the old ones.

![A category's page in the dark theme, from Input group down: each component's stories and generated variants, with the panel open beside them](docs/screenshot.jpg)

It reads the stories files Storybook reads, without Storybook. It is not a Storybook
replacement: there are no controls, no addons and no docs pages.

This library is extracted from [dns.tools](https://dns.tools). Check out our
[domain monitoring and security APIs](https://dns.tools/docs) if you need them.

[docs/research.md](docs/research.md) has the similar tools, and the names looked at before
this one.

## Run the demo

Needs Node 24 or later.

```bash
yarn install
yarn standalone
```

That opens the stylebook of the project in `demo/` at http://localhost:6100: all 64 stock shadcn
components, and the two boards shadcn/create shows a theme on, under shadcn's stock theme. The
demo has no stories of its own: every story it shows is one the package ships
([Stock stories](#stock-stories)).

## What it shows

| View                      | What is on it                                                                                                                         | Where it comes from                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [Components](#stories)    | Every component that has stories, by category, with a page for each category. Under its stories, each component's variants, generated | Stories files, the package's stock stories, and the `cva` in the component's own file |
| [Patterns](#patterns)     | Components in use together, at the page's full width                                                                                  | `<Name>.pattern.tsx` files                                                            |
| [Typography](#typography) | The type scale, weights, families, tracking and text colors                                                                           | Tailwind's classes, and the config                                                    |
| [Icons](#icons)           | The project's own icons, and the icons of each package that the code imports                                                          | The icons folder, and the imports                                                     |
| [Colors](#colors)         | Tailwind's palettes, the project's own, and the theme's color tokens light and dark                                                   | Tailwind, and the theme's CSS file                                                    |
| [Theme](#theme)           | The radii, the shadows and the spacing on one page: a small example of each, and every step with what the page works it out to        | The theme's CSS file                                                                  |

A project can add [pages of its own](#pages-of-your-own) to any of them.

Everything shown has its path in the code under it, with a copy button. A component or a
pattern that says what it is has that under its name too, on one line that opens in full.

## Getting around

- **The rail** down the left edge of the window opens the panel. With the panel open, its right
  edge closes it. `Ctrl+B` (`⌘B` on a Mac) does both from the keyboard, as it folds an editor's
  side bar. Open or closed is remembered.
- **The panel** lists the six views. Components and Patterns start open, and Typography, Icons,
  Colors and Theme start closed. A name opens its page and its list, and the arrow beside it
  only opens or closes the list. Hold `Option` (`Alt`) and the arrow does all of them: a
  section's arrow every list in the section, and a category's arrow every category beside it.
  A section that closes closes its lists too. The place being read is marked as the page
  scrolls.
- **The search** at the top of the panel looks through every component, story, pattern, icon,
  color and theme step. Press `/`, or `Ctrl+K` (`⌘K` on a Mac) as for a command palette, to
  open the panel at it. Then the arrow keys move, `Enter` opens and `Escape` clears. `Ctrl+K`
  again closes the panel.
- **A plain key is left alone** where it is being typed (a field) or steers a component (a menu
  or a list that jumps to the item a letter starts).
- **The switch** in the panel's head changes light and dark. The standalone server opens dark
  on a first visit, and the choice is remembered.

The frame is white, black and neutral grays in the system's fonts, so it looks the same on any
site and never passes for part of what it shows.

## Use it in a project

```bash
yarn add --dev @aoxborrow/stylebook
```

It needs Node 24 or later, and React 18 or later in the project.

### Standalone

```bash
yarn stylebook              # the project in this folder, on http://localhost:6100
yarn stylebook path/to/app  # another folder
```

The standalone server is Vite with one plugin. It uses the project's own Tailwind (the Vite
plugin if the project has it, or else its PostCSS config) and its `tsconfig.json` paths, and it
loads the CSS files the config names. It writes nothing into the project but Vite's cache
(`node_modules/.stylebook`, or `--cache-dir`).

A project made with shadcn (one with a `components.json`) needs no setup: its components show
with the package's stories, and its theme file is found. Add this line to the CSS the stylebook
loads, for the classes the typography and theme pages draw with:

```css
@import '@aoxborrow/stylebook/specimens.css';
```

A component that imports `next/link`, `next/image` or `next/navigation` gets a plain stand-in
there, and `process.env` has `NODE_ENV` and the project's `NEXT_PUBLIC_` variables. Tried on
three Next.js sites: their stories render, but a site's fonts (`next/font`) and imported images
don't come through, so a Next.js site is better served by a route.

### As static files

```bash
yarn stylebook build                       # into stylebook-static
yarn stylebook build --out public/design   # another folder
yarn stylebook build --base /design        # to be served from /design, not the site's root
```

The same stylebook as files, for any host that serves files: a preview of a branch, a page of
the docs. It writes the page at every address the stylebook has (`/typography`,
`/components/layout`), so a link to any of them works, and a reload, with no rule on the host
to send every address to one page. An address it doesn't have gets `404.html`, the same page,
on a host that uses one.

What it shows is what the project's files held when it was built.

### On a route of a Next.js app

`examples/next` is the least a site needs: a page that scans on the server, and a client part
with the loaders and the site's router.

```bash
yarn example:next
```

```tsx
// app/stylebook/[[...path]]/page.dev.tsx
import '@aoxborrow/stylebook/styles.css';
import { pageTitle, scan } from '@aoxborrow/stylebook/scan';
import { StylebookClient } from './client';

// the tab's title, which Next writes from here: 'Layout · Stylebook'
export async function generateMetadata({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  return { title: pageTitle(await scan(process.cwd()), `/${path.join('/')}`) };
}

export default async function StylebookPage() {
  return <StylebookClient manifest={await scan(process.cwd())} />;
}
```

```tsx
// app/stylebook/[[...path]]/client.tsx
'use client';
import { usePathname, useRouter } from 'next/navigation';
import { Stylebook, type Loaders, type Manifest } from '@aoxborrow/stylebook';

const loaders: Loaders = {
  stories: file => import(`../../../components/${file.slice(11, -12)}.stories.tsx`),
  // the stock components' own files, for their generated variants
  component: file =>
    file.startsWith('components/ui/')
      ? import(`../../../components/ui/${file.slice(14, -4)}.tsx`)
      : Promise.reject(new Error('not a stock component')),
  pattern: file => import(`../../../patterns/${file.slice(9, -12)}.pattern.tsx`),
};

export function StylebookClient({ manifest }: { manifest: Manifest }) {
  const router = useRouter();
  return (
    <Stylebook
      manifest={manifest}
      loaders={loaders}
      basePath="/stylebook"
      pathname={usePathname()}
      navigate={router.push}
    />
  );
}
```

The loaders are written in the site because a bundler has to see each `import()` written out.
`component` brings a component's own file, for its generated variants, and `icons` (not shown)
brings a group of icons.

**Only `next dev` serves it.** The page is named `page.dev.tsx`, and the config gives the dev
server that ending and a build none:

```ts
// next.config.ts
import type { NextConfig } from 'next';
import { devPageExtensions } from '@aoxborrow/stylebook/next';

export default (phase: string): NextConfig => ({
  pageExtensions: devPageExtensions(phase),
});
```

Next.js takes a file as a route only where its name ends in one of `pageExtensions`. In a build
`dev.tsx` isn't one, so the app has no `/stylebook` route: the address answers with the site's
own 404, and none of the stylebook is compiled or shipped. A `layout.dev.tsx` beside the page
works the same way. An app with endings of its own passes them:
`devPageExtensions(phase, ['tsx', 'ts', 'mdx'])`. To ship the stylebook with the site, name the
page `page.tsx` and leave the config alone.

Three things differ from the standalone server, each found by putting the package on a real
site's route:

- **Everything shown is client code.** `<Stylebook>` is a client component, so each file a
  loader can reach is bundled for the browser. Stories are written for that. A `component`
  loader over the whole `components` folder would take in every file there, and one that
  imports `next/headers` or `server-only` then fails the build: point it at the folder whose
  components have variants, as above. A pattern can't be a server component either.
- **The package's stories don't stand in.** A bundler given one `import()` for them takes all
  64, and the ones for components the project doesn't have fail to build. Copy them in once
  with `stylebook copy --all` ([Stock stories](#stock-stories)), and set `stockStories: false`.
- **The CSS** is the site's own, plus a file the stylebook's route imports for the classes only
  stories and patterns use, with `@import '@aoxborrow/stylebook/specimens.css'` among its other
  imports at the top.

### On an Astro site

`examples/astro` is a static Astro site with React, Tailwind 4 and shadcn's components on Base
UI. The stylebook is at `/stylebook` under `astro dev`, and `astro build` has none of it.

```bash
yarn example:astro
```

```js
// astro.config.mjs
import react from '@astrojs/react';
import stylebook from '@aoxborrow/stylebook/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [react(), stylebook()],
  vite: { plugins: [tailwindcss()] },
});
```

The stylebook is no page of the site's. Under `astro dev` the integration adds the stylebook's
Vite plugin, and the plugin answers for `/stylebook` and every address under it from the site's
own dev server. So the site's Tailwind, React and import alias are the ones the stories are
built with, and the page reloads as files change: a component updates in place, and a story or
a token reloads the page. `stylebook({ path: '/design' })` serves it somewhere else.

- **A build has nothing of it.** Any other command (`build`, `preview`, `sync`) adds nothing: no
  page, no script, no style.
- **The package's stories stand in**, loaded from the package as they are. Nothing is copied,
  unlike on a Next.js route.
- **It is not an Astro page**, so nothing a layout puts in `<head>` reaches it. It loads the CSS
  the config names and nothing else. A font the site loads with a `<link>` in its layout, or
  with Astro's own font tools, is not loaded on `/stylebook`: load it from the stylebook's
  stylesheet, with an `@font-face` or an `@import`.
- **The checks read `.astro` and `.mdx` pages**, so a component only an Astro page uses is in
  use, not an orphan.

Two stylesheets keep the stylebook's classes out of the site's CSS. Tailwind reads every file
of a project for class names, the stories and patterns too, so the site's stylesheet leaves
those out, and one that only the stylebook loads takes them in:

```css
/* src/styles/global.css, the site's */
@source not "../**/*.stories.*";
@source not "../components/examples/**/*.astro";
@source not "../patterns/**/*.tsx";
```

```css
/* src/stylebook.css, the stylebook's */
@import './styles/global.css';
@import '@aoxborrow/stylebook/specimens.css';

@source "./**/*.stories.*";
@source "./patterns/**/*.tsx";
```

Both name files by a pattern, not a folder by its name. A folder left out by name
(`@source not "../patterns"`) stays out for the files in the folders inside it, whatever the
stylebook's stylesheet takes back in, and their classes go missing from the stylebook.

```ts
// stylebook.config.ts
export default { css: ['src/stylebook.css'] };
```

#### With fulldev/ui

[fulldev/ui](https://ui.full.dev) is shadcn's components written as Astro files, for a site with
no React. Its installer puts a component's examples in the project too, and the stylebook shows
those with nothing to write:

```bash
npx shadcn@latest add @fulldev/dialog @fulldev/dialog-examples
```

Each file in `src/components/examples/dialog` is a story of the dialog
([examples as stories](#examples-as-stories)), under the title and the description shadcn's
dialog has here.

- **The site needs no React integration**, only the stylebook's. The stylebook's own page does
  run on React, so `react` and `react-dom` are development dependencies. Nothing of them is in
  the site's build.
- **Leave the examples out of the site's CSS**, as in the two stylesheets above. All 50 sets add
  about 15 KB to it (3 KB zipped).
- **[bejamas/ui](https://ui.bejamas.com)** keeps its components the same way, and its installer
  has no examples. Write your own in the same folders, or stories files: the comment at the top
  of each component has some to copy, under `@preview` and `@examples`. An example of a toast
  needs a `<Toast />` in it, since each story is a page of its own. Five of its components are
  not shadcn's (date, hamburger menu, link group, marquee, sticky surface) and are listed under
  Uncategorized until their files have [a `@stylebook` tag](#stories).

This was tried with all 50 sets of fulldev's examples, 331 stories, with dialogs, menus, a
select, a sheet, a drawer and a toast opened in the browser; and with all 46 components of
bejamas's, the 183 examples in their comments as stories, and everything that opens opened.

#### With Preact

The stylebook runs on Preact as it is, through Preact's compatibility layer. Nothing of the
stylebook's changes: two settings of the site's do.

```js
// astro.config.mjs
import preact from '@astrojs/preact';

export default defineConfig({
  integrations: [preact({ compat: true }), stylebook()],
});
```

```json
// package.json
"overrides": {
  "react": "npm:@preact/compat@latest",
  "react-dom": "npm:@preact/compat@latest"
}
```

- **`compat: true`** stands Preact in wherever a file imports `react`: the site's components,
  the stylebook's own code and the package's stories.
- **The overrides** make the package manager itself give Preact to packages written for React.
  Without them `astro dev` works and `astro build` does not: a component built on such a
  package (shadcn's, on Base UI) stops the build with "[object Object] is not a valid HTML tag
  name", or renders as nothing with no error. `overrides` is npm's name for it. pnpm has
  `overrides` too and Yarn has `resolutions`; only npm's was tried here.

This was tried on Preact 11.3 with nine of shadcn's components on Base UI: every page of the
stylebook, a select, tabs and a dialog in the browser, and the components rendered to static
HTML by `astro build`. Base UI doesn't claim to support Preact, so another component may
still misbehave. The page's JavaScript came to 74 KB, against 258 KB on React.

### In a Vite app

`stylebook()` from `@aoxborrow/stylebook/vite` provides `virtual:stylebook`, which exports
`manifest`, `loaders` and `Wrapper`. Mount `<Stylebook>` with them on any route. Or let the
plugin serve the stylebook's own page from the app's dev server:
`stylebook({ page: '/stylebook' })` answers for that address and the ones under it, and
leaves every other to the app.

## Stories

A component is in the stylebook when it has stories. There are three ways it gets them, tried in
this order.

### A project's own stories

A stories file sits beside its component: `components/ui/button.stories.tsx`. It is Component
Story Format 3, the format Storybook reads.

```tsx
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/ui/button';

const meta = {
  title: 'Actions and forms/Button',
  component: Button,
  args: { children: 'Button' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Outline: Story = { args: { variant: 'outline' } };
```

- **The title names the category**: the part before the slash. The config's `categories` sets
  the ones that come first, and the rest follow by name. With none set they are all by name.
  The stock stories use seven: Actions and forms, Conversation, Data display, Feedback, Layout,
  Navigation and Overlays.
- **Types** come from the package, as above, or from Storybook. Nothing here needs Storybook
  installed.
- **`args`, `render`, `decorators`, `parameters` and `name`** work as in Storybook. A `layout`
  parameter of `padded` or `fullscreen` gives the story the page's width. A story of an Astro
  component has it unless its `layout` is `centered`.
- **Storybook's helpers** (`fn`, `action`, `expect`, `userEvent`) load and work where Storybook
  is installed. A story's `play` function is not run, so the story shows as it first renders.
- **A story tagged `'!dev'`**, which Storybook keeps out of its sidebar, is left out here too:
  such stories are tests.
- **A description** shows under the component's name: one line, cut where its room runs out,
  which a press opens in full. It is read from where Storybook's docs read it, in this order:
  `parameters: { docs: { description: { component: 'A trail of links.' } } }` in the meta, a
  doc comment (`/** */`) above the meta, or a doc comment above the component in its own file.
  The search looks through it too.

### Stock stories

The package ships stories for shadcn's stock components: 64 files, 446 stories, in
`packages/stylebook/stories/base`, each with a one-line description of its component. A project
doesn't copy them. The scanner looks beside each
component first, and where a stock component has no stories file of its own, the package's
stand in. So a project that has only installed its shadcn components already has every one of
them in its stylebook.

- **A project's own stories win.** Once `components/ui/button.stories.tsx` exists, the package's
  button stories are no longer used.
- **They are for the Base UI components only**: a project whose `components.json` has a style
  that starts `base-`. There are none for the Radix ones yet.
- **A story is used only where the project has everything it imports**: the other components it
  shows (the card's stories also draw a button), and the packages (`lucide-react`,
  `recharts`). Otherwise that component is left out.
- **Its path in the stylebook** is the name it is imported by,
  `@aoxborrow/stylebook/stories/base/button.stories.tsx:22`.
- **To turn them off**, set `stockStories: false` in the config.

They were written against the components as the shadcn CLI wrote them on 24 December 2026, so
a component a project has restyled or changed may not fit its stock story. Copy the story and
change it:

```bash
stylebook copy button card     # these two
stylebook copy --all           # every component shown with the package's stories
stylebook copy button --force  # replace stories the project already has
```

`stylebook copy` writes the package's story beside the component, as
`components/ui/button.stories.tsx`, where the project owns it and the stylebook reads it in
place of the package's. It names the project's files by the project's own alias, and a helper
the story took from the package is written into the file. Pass `--root <folder>` for a project
in another folder. It copies whether or not the config has `stockStories: false`, which is the
setting of a project that has to copy them.

### Components that are not React

A stories file is the same format whatever the component is made of. What changes is what a
story draws.

**A CSS class, or a custom element.** `render` returns markup: a string of HTML, or a DOM
node. The stylebook puts it on the page as it is.

```ts
// components/Chip.stories.ts: the component is a class in Chip.css
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import './Chip.css';

const meta = { title: 'Data display/Chip' } satisfies Meta;
export default meta;

export const Accent: StoryObj<typeof meta> = {
  render: () => '<span class="chip chip-accent">Published</span>',
};
```

```ts
// components/copy-button.stories.ts: importing the element's file defines it
import './copy-button';

export default {
  title: 'Actions and forms/Copy button',
  args: { value: 'yarn add --dev @aoxborrow/stylebook' },
  render: ({ value }: { value: string }) =>
    `<copy-button value="${value}"><button type="button">Copy</button></copy-button>`,
};

export const Default = {};
```

- **A string is markup where it opens with a tag.** Any other string is text, as before.
- **A script inside the markup doesn't run.** What the markup needs to work comes from what the
  stories file imports: the stylesheet, or the file that defines the element.
- **The component's file** is the one beside the stories file of the same name: `Chip.css`,
  `copy-button.ts`.

**An Astro component.** A browser can't run one, so the site's own dev server draws its
stories. The story names the component, its props as `args`, and the markup that goes inside
it: `slot` for the default slot, and `slots` for the named ones.

```ts
// components/Callout.stories.ts
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import Callout from './Callout.astro';

const meta = {
  title: 'Feedback/Callout',
  component: Callout,
  args: { title: 'Heads up' },
  slot: 'The stylebook is served by <code>astro dev</code> only.',
} satisfies Meta<typeof Callout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Note: Story = {};
export const Warning: Story = { args: { tone: 'warning' } };
export const WithAction: Story = { slots: { action: '<a href="/docs">Read more</a>' } };
```

- **The scanner knows it by its import.** A stories file that imports a `.astro` file is the
  server's to draw, and so is one that imports a folder whose `index.ts` passes one on.
- **It needs the Astro integration.** Under `astro dev` the integration adds a page that
  renders one story, and the stylebook shows that page in a frame as tall as the story, in
  the stylebook's theme. It is a real page of the site, so the component's scoped styles and
  its script work as they do on the site, and it reloads when the component changes.
- **The standalone server can't draw it**, and says so in the story's place.
- **The type checker needs telling what a `.astro` file is**, where `tsc` checks the stories
  and not Astro's own tools:

  ```ts
  // src/env.d.ts
  declare module '*.astro' {
    const component: (props: Record<string, unknown>) => unknown;
    export default component;
  }
  ```

#### Examples as stories

`slot` is a string of HTML, which is enough for a component that is one tag. One that comes in
parts (a dialog, its trigger, its content) is put together in markup, so its story is an Astro
file of its own:

```astro
---
// src/components/examples/dialog/dialog-demo.astro
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
---

<Dialog>
  <DialogTrigger>Open</DialogTrigger>
  <DialogContent>Hello</DialogContent>
</Dialog>
```

- **A folder is a component and a file is a story.** `dialog/dialog-demo.astro` is the story
  "Demo" of the component `dialog`: `ui/dialog/dialog.astro`, `ui/dialog.astro`, or the same
  beside the examples folder. The folder is `examples` in `src/components`, and the config's
  `examples` names another.
- **The title** is the one shadcn's component of that name has here. Any other component gives its
  category in its own file, with [the `@stylebook` tag](#stories) in a comment: `// @stylebook Data display`.
  Its description is the text of a `@description` tag there.
- **A stories file wins.** A component with one has its stories and not its examples.
- **The width.** A component of shadcn's is shown at its own width, with at least 24rem for a
  field that would fill the page, and on the left, where the other stories are. One that the
  package's own stories give the page's width (a table, an empty state), one of the site's own,
  and an example with a `<main>` in it have all of it.
  An example whose outermost element has a `max-w-` class keeps to that.
- **The frame grows** for what opens over the page, and goes back when it closes.
- **A story loads as it is scrolled to**, two at a time, so the first ones show quickly
  however many the page has. Past about thirty, the ones farthest away are unloaded, and load
  again when they are scrolled back to: each holds a connection to the dev server, and a
  browser allows 255 over all of its tabs.

No component of these kinds has generated variants.

### Generated variants

A component's variants need nothing written. The scanner reads each `cva()` call from the
component's file as text: the variants, their values in the order they are written, and the
defaults. It gives the set to the exported component of that file that calls it.

```tsx
const badgeVariants = cva('inline-flex rounded-full', {
  variants: { tone: { neutral: '...', accent: '...' } },
  defaultVariants: { tone: 'neutral' },
});

export function Badge({ tone, className, ...props }) {
  return <span className={badgeVariants({ tone, className })} {...props} />;
}
```

That is enough for a "Badge variants" story under the component's other stories: a row for
each variant with every value of it, a grid of every pair of the first two, and the path and
line of the `cva` to copy.

A component with no `cva` has variants too, where its props are a choice of words. The scanner
reads them from the component's own signature, with the default its parameters give:

```tsx
function Card({
  size = 'default',
  ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
```

That is a "Card variants" story with a row for `size`. A prop the component's `cva` already has
stays the `cva`'s, and a choice that isn't of how it looks (`type`, `dir`, `role`) is left out.
Only a type written in the signature is read: one named there and declared elsewhere is not
followed.

- **What goes inside the component** is its own name, or the text of a `@sample` tag in its
  file. A size named `icon` or `icon-…` gets a `+`, since text would spill out of it.
- **A component with no stories at all** is listed when its file carries a `@stylebook` tag, in
  a line comment or a block:

  ```tsx
  // @stylebook Data display/Status badge
  // @sample Fixed
  ```

  The tag is a title, as a stories file would give it. With no slash it is the category, and
  the component names it. A tagged component with no `cva` is drawn once.

- **A component that needs a parent around it has no generated story.** The scanner reads two
  signs from its text. It renders a part of a primitive without the primitive's root:
  `<SelectPrimitive.Trigger>`, where a primitive is a name that ends in `Primitive`, as shadcn
  imports them, or one imported from Base UI or Radix. Or it calls a hook its own file declares
  that throws without its provider: `useSidebar()`. Drawn by itself such a component throws,
  and though the page leaves it off, React still reports the error and Next.js shows it over
  the page. In the demo this leaves out nine, such as `SelectTrigger`, `SheetContent` and
  `DropdownMenuItem`.
- **A generated story that still can't be drawn is left off the page**: one that throws for
  another reason, or one placed against its parent that draws nothing. A component listed by a
  tag is always tried and shows its error, since its file asked. In the demo 28 of the 29 sets
  draw: 18 from a `cva`, and 11 from props.
- **To turn them off**, set `variants: false` in the config, or `parameters: { variants: false }`
  in one stories file's default export.

The reading follows the shape `cva` and shadcn's components are written in: a `const`, an
object literal, a function at the top of the file. A `cva` built another way (variants spread
from another object, a call inside a function) is not found.

## Patterns

A pattern is components in use together: a board of cards, a page's header, a form. It is for
judging the theme on many components at once, which a story of one component can't show.

- **A pattern is a file** named `<Name>.pattern.tsx`, anywhere under `patterns/`, whose default
  export is the component. `patterns/shadcn/Shadcn01.pattern.tsx` is "Shadcn 01".
- **It may use any markup** around the components it shows, and import anything of the
  project's.
- **A new file shows up by itself.** There is no list to add it to. Patterns are listed in the
  order of their paths.
- **Its description is a comment**: the first paragraph of the one on top of its default
  export, or else of the one that stands by itself after the imports, with a blank line under
  it. A comment that opens with the pattern's name and a colon (`// Data table: rows and
columns…`) is shown without the name.
- **A pattern is not the site.** A component only patterns, stories and tests import still
  counts as an orphan ([the rules](#the-rules-it-checks)).

The demo's two patterns are the boards shadcn/create shows a theme on.

## Typography

The page sets a line of sample text in each class it names, so a line shows what that class
does in this project: the type scale (`text-xs` to `text-5xl`), the weights, the families, the
tracking, and the text colors the theme has tokens for (`text-muted-foreground`). Before them
is the project's prose, if it has any.

The config adds what a project has beyond Tailwind's:

```ts
typography: {
  sample: 'Sphinx of black quartz, judge my vow',
  sizes: [{ name: 'text-display', className: 'text-display font-heading' }],
  families: [{ name: 'font-heading', className: 'font-heading text-2xl' }],
  colors: [{ name: 'body', className: 'text-body text-base' }],
},
```

A class named in the config is in a file of the project, so Tailwind finds it. The built-in
ones are in `specimens.css`.

**Prose** comes first on the page: one article with every element a prose class styles
(headings, a lead, lists, code, a quotation, a table), set in each prose class the project has,
so they can be compared. A project with `@tailwindcss/typography` gets `prose` by itself. Name
a project's own in the config:

```ts
typography: {
  prose: [
    { name: 'Prose', className: 'site-prose' },
    { name: 'Prose, small', className: 'site-prose-sm', short: true }, // the article's start only
  ],
},
```

## Icons

The icons page shows the icons the project draws with, not the thousands a package has.

- **The project's own icons** are the files in `components/icons`, a component a file:
  `Logo.tsx` exports `Logo`, or a default. Each is drawn with its file's path to copy.
- **A package's icons** are the ones the code imports from it, read from the imports. The
  package is `lucide-react` if the project has it. Name others in the config:

  ```ts
  icons: {
    dir: 'components/icons',
    families: [{ id: 'tabler', label: 'Tabler', package: '@tabler/icons-react' }],
  },
  ```

- **Each icon says how many files import it**, and its title lists them.
- **Three groups** in each family: the icons the site uses, the ones only stories, patterns and
  stylebook files import, and the project's own that nothing imports.

In a site with its own loaders, the `icons` loader brings a group: a package's exports, or the
project's icons by their files' names.

## Colors

Three pages, each left out when it has nothing on it.

- **Tailwind**: Tailwind's own palettes, from the copy the project has installed. Each is one
  row of its shades, painted with the color as it is written, so it looks the same in both
  themes.
- **Custom**: the palettes only this project has. There are two ways it finds them:
  - a module the project keeps its palettes in, named in the config as `colors.palettes`. Its
    default export is `{ grape: { 50: '#efedff', 100: '#e9e6ff' } }`, and each family's line
    in the file is shown to copy. With a module, the Tailwind page lists only the Tailwind
    families the module has;
  - without one, any scale among the theme's tokens that isn't one of Tailwind's names: three
    or more tokens that differ only in a shade number (`--brand-50`, `--brand-100`).
- **Tokens**: the theme's color tokens (`background`, `primary`, `muted-foreground`), each
  painted from the token itself, so it follows the theme, over a checker that shows through a
  clear one. Under it is what the theme sets it to in light, in dark where that differs, and
  the line it is set on.

The theme is the CSS file shadcn's `components.json` names, or `colors.theme` in the config.
Two shapes are read: shadcn's (variables under `:root` and `.dark`, made colors by
`@theme inline`) and Tailwind's own (`--color-*` in `@theme`, with `.dark` setting them again).

## Theme

One page for the theme's scales other than color. Each has a small example and its steps.

- **Radius**: the top of a card with a badge, a field and two buttons. Then every step from
  `rounded-xs` to `rounded-4xl`, with the base `--radius` they are worked out from.
- **Shadows**: a card with a field, a menu open over it and a dialog over both. Then every step
  from `shadow-2xs` to `shadow-2xl`, with its light and dark values where the theme sets them.
- **Spacing**: a form in a card with the space itself hatched. Then bars at 14 multiples of
  `--spacing`.

Under each step is what the page works it out to (10px), what the theme file writes
(`calc(var(--radius) * 0.8)`) and the line to copy. A step the file leaves alone says
"Tailwind's default". A step the theme adds (`--radius-card`) is listed after Tailwind's.

The examples are plain boxes in the stylebook's own grays, not the project's components. Each
takes only the scale it is about from the project, so it works before the project has any
components, and a key under it says which class each part uses. The classes are the ones
shadcn's stock components use: `rounded-xl` and `shadow-xs` on a card, `rounded-md` on a field,
`shadow-md` on a menu.

The radius and shadow steps are drawn with their classes, which the project's CSS has to hold:
that is what `specimens.css` is for.

## Pages of your own

For what a site has that no page of the stylebook covers (a table of each product's color, a
voice guide), write a component and list its file in the config:

```ts
pages: [
  { label: 'Tools', file: 'app/stylebook/ToolColors.tsx', section: 'colors' },
  { label: 'Voice', file: 'app/stylebook/Voice.tsx' },
],
```

- **The file's default export is the page**, or the export named as the file is. It draws what
  it likes, under its name and its file's path.
- **`section`** puts it at the end of one of the panel's sections: `components`, `patterns`,
  `typography`, `icons`, `colors` or `theme`. Without one it is under Pages, a last section.
- **Its address** is `/pages/<its label>`, and the search finds it.
- **It is no use of a component.** As with a pattern, a component that only a page imports is
  still an orphan.
- **In a site with its own loaders**, the `page` loader brings the file:

  ```ts
  page: file => import(`../${file.slice(14, -4)}.tsx`),
  ```

## Config

A project with a `components.json` needs no config. One that keeps its code under `src` is
found by the `@/*` path in its `tsconfig.json`. To change a default, write `stylebook.config.ts`
at the project's root (`stylebook.config.mts` where the package.json says
`"type": "commonjs"`):

```ts
import type { StylebookConfig } from '@aoxborrow/stylebook/scan';

const config: StylebookConfig = {
  title: 'Stylebook', // the name on the rail and the panel
  stories: ['components'], // folders searched for stories files
  patterns: ['patterns'], // folders searched for patterns (and src/patterns under a src alias)
  stock: 'components/ui', // the stock components' folder
  examples: 'components/examples', // Astro components' examples, each of them a story
  categories: ['Layout', 'Data display'], // the categories listed first, the rest by name
  alias: '@/', // how an import names a file from the project's root
  variants: true, // draw each component's cva variants
  stockStories: true, // use the package's stories where a stock component has none
  icons: { dir: 'components/icons', families: [] },
  colors: { theme: 'app/theme.css', palettes: 'tailwind.colors.js' },
  typography: { sample: 'Sample text' }, // and sizes, families, colors, prose
  pages: [], // pages of the project's own
  css: ['app/globals.css'], // standalone: the CSS files to load
  setup: 'stylebook.setup.tsx', // standalone: a module that exports Wrapper, for providers
  theme: 'dark', // standalone: the theme a first visit opens in
};

export default config;
```

`setup` is for what the components need around them. The module exports `Wrapper`, a component
put around everything the stylebook shows:

```tsx
export function Wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
```

## The rules it checks

```bash
stylebook check        # this folder; exits 1 if a rule is broken
```

Or `check()` from `@aoxborrow/stylebook/checks` in a test.

- **No orphans.** A component the stylebook lists (by its stories, or by a `@stylebook` tag) that
  only its stories, tests and patterns import is an error. The stock components are exempt,
  since one can be installed ahead of its first use.
- **Every stock component has stories**, its own or the package's. An Astro one has its own, or
  examples.
- **Every stories file has a title of its own, with a category.**

`demo/stories.test.tsx` is the test a project copies: it renders every story and runs the
checks.

## How it works

Three parts, in `packages/stylebook/src`:

- **The scanner** (`scan/`) reads a project's files as text and returns a manifest: plain data
  that says what there is. It runs nothing and loads no component. It needs Node and nothing
  else.
- **The component** (`ui/`, exported as `<Stylebook>`) draws the manifest. It is React and
  nothing else: no Next.js, no router, no icon package. Its styles are built ahead of time with
  a prefix (`sc:`), so it needs no Tailwind in the site and can't meet the site's classes.
- **The loaders** bring a project's code to the component: a stories file, a component's own
  file, a pattern, a group of icons. A bundler has to see an `import()` written out to make a
  chunk of each file, so the loaders are written where the bundler is: by the Vite plugin for
  the standalone server, or by hand in a site.

## The repository

| Folder                       | What it is                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| `packages/stylebook`         | The library                                                                                            |
| `packages/stylebook/stories` | The stories the package ships for shadcn's stock components                                            |
| `demo`                       | A barebones project for the standalone server: stock shadcn and two boards, with no stories of its own |
| `examples/next`              | The stylebook on a route of a Next.js app                                                              |
| `examples/astro`             | The stylebook on an Astro site's dev server                                                            |
| `docs/research.md`           | Similar tools, and the names looked at                                                                 |

```bash
yarn standalone      # the demo, from the library's source
yarn example:next    # build the library, then the Next.js example on http://localhost:6200
yarn example:astro   # build the library, then the Astro example on http://localhost:6300
yarn build           # the library, to packages/stylebook/dist
yarn test            # the library's tests, and every stock story on the demo's components
yarn check           # the rules, on the demo
yarn lint            # types, ESLint and formatting
```

To release a version: set it in `packages/stylebook/package.json`, commit, and push a tag of
the same number. `.github/workflows/publish.yml` checks and publishes it.

```bash
git tag -a v0.3.0 -m 0.3.0
git push origin v0.3.0
```

The frame's icons are copied from Lucide by `yarn workspace @aoxborrow/stylebook icons`. Its
classes all carry the `sc:` prefix: write `sc:flex`, never `flex`, in `packages/stylebook/src/ui`.

## Where it came from

Stylebook started as the `/showcase` page of [dns.tools](https://dns.tools), which looks up DNS,
WHOIS, DNSSEC and email records. If you need
[domain monitoring or security APIs](https://dns.tools), check it out. The page was pulled out
into this library so other sites could have the same one.

What changed on the way:

- **Nothing here imports Next.js.** Links, the current page and the theme switch were Next's
  and `next-themes`'. The component now has a small router and theme switch of its own, and
  takes a site's in props.
- **Every page renders in the browser.** The patterns, icons and colors pages were server
  components. A pattern that needs the server (an async component, a database read) no longer
  works: it shows components that take their data as props, with sample data in the file.
- **The stock stories are the package's**, where a site used to keep a copy of its own.
- **The typography page is data.** The scale, weights and tracking are built in, and a site's
  extra sizes, families and prose classes go in the config.
- **Both theme shapes are read**: shadcn's variables under `:root`, and a Tailwind theme's own
  `--color-*`.
- **A story's id** matches the one Storybook's index builds (`Ipv6` ends `ipv-6`).
- **New here:** generated variants, the `@stylebook` tag, the Theme page, pages of a project's
  own, the rail and its shortcut.

## Not built yet

- Stock stories for the Radix components.
- Generated variants for a component that is not React: an Astro component's props, or a custom
  element's attributes.
- An Astro component's stories in the standalone server and in a static build. They need
  Astro's dev server.
- Stock stories standing in on a route of a Next.js app. There they are copied in
  (`stylebook copy --all`).
- Stand-ins in the standalone server for the rest of what Next gives a site: `next/font`, an
  image import as an object with its size, and Node's modules in the browser (`node:url`).
- More from the component itself. The two tags, the `cva` variants and the variants from a
  prop's type are built. Not built: a prop whose type is declared away from the signature, a
  way to name the parent a part needs, and examples written in a doc comment.
  [docs/research.md](docs/research.md#stories-defined-in-the-component) has the thinking.

## License

MIT. See [LICENSE](LICENSE).

## Credits

The two boards in `demo/patterns/shadcn` are shadcn's, under its license
(`demo/patterns/shadcn/LICENSE.md`). The stock components in `demo/components/ui` are as the
shadcn CLI wrote them. The frame's icons are Lucide's (ISC License). Some of the sample text in
the package's stories is shadcn's own example text, by way of
[lloydrichards/shadcn-storybook-registry](https://github.com/lloydrichards/shadcn-storybook-registry)
(MIT License).
