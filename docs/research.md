# Research: similar tools and the name

Searched on 24 December 2026, on npm and GitHub only. Stars and download counts are from that
day. Domains, trademarks and other package registries were not checked.

## What this is next to

Almost every Storybook alternative is a separate dev server with its own build, usually on
Vite. This one started as a route inside the site's own build, so components render with the
site's real CSS, fonts and theme. Nothing found puts Storybook-format stories on a Next.js
route. The standalone mode here is the same shape as the others: a Vite server beside the app.

What was not found anywhere else:

- the orphan check (a component that only its stories and tests import is an error)
- patterns kept apart from stories
- the icons, colors and type pages beside the components
- a path and a copy button on everything shown

## Similar libraries

| Library                                                                                      | What it is                                                                                                                           | Stars | Reads Storybook stories            |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----- | ---------------------------------- |
| [Storybook](https://github.com/storybookjs/storybook)                                        | The standard. 41M npm downloads a week                                                                                               | 92k   | Yes                                |
| [React Cosmos](https://github.com/react-cosmos/react-cosmos)                                 | Sandbox built on "fixtures", one file per component state. 100k downloads a week                                                     | 8.7k  | No                                 |
| [Playroom](https://github.com/seek-oss/playroom)                                             | Type JSX against your own components, side by side at several widths                                                                 | 4.6k  | No                                 |
| [Histoire](https://github.com/histoire-dev/histoire)                                         | Vite story tool, Vue and Svelte first                                                                                                | 3.6k  | No                                 |
| [Ladle](https://github.com/tajo/ladle)                                                       | Vite story tool for React. 580k downloads a week, last push June 2026                                                                | 3.0k  | Yes                                |
| [Astrobook](https://github.com/ocavue/astrobook)                                             | An Astro integration mounted at a subpath of the site                                                                                | 402   | A subset (args, decorators)        |
| [StoryLite](https://github.com/itsjavi/storylite)                                            | Light multi-framework story tool                                                                                                     | 149   | Described as compatible with CSF 3 |
| [Openstory](https://github.com/millionco/openstory)                                          | "Storybook for Agents", a drop-in replacement on Vite, in alpha                                                                      | 24    | Yes                                |
| [`@soroe/soroe`](https://www.npmjs.com/package/@soroe/soroe)                                 | Bun-native catalog, many frameworks                                                                                                  | small | Says yes                           |
| [`@awarebydefault/display-case`](https://www.npmjs.com/package/@awarebydefault/display-case) | Bun-native "AI-friendly component showcase"                                                                                          | small | Not checked                        |
| [`@jogak/*`](https://www.npmjs.com/package/@jogak/core)                                      | Vite plugin, viewer and CLI                                                                                                          | small | Not checked                        |
| [`@designtools/docs`](https://www.npmjs.com/package/@designtools/docs)                       | Design-system docs as a package: pages, a workbench per component, rules, patterns. Mentions Next. Only its npm description was read | small | Not checked                        |
| [ng-prism](https://github.com/dyingangel666/ng-prism)                                        | Angular. A decorator on the component, no story files                                                                                | 39    | No                                 |
| [storyless](https://github.com/VidunderGunder/storyless)                                     | Builds components in isolation inside your own app, "when Storybook is too much". Dormant since 2024                                 | 3     | No                                 |
| [contactsheet](https://github.com/Bearisbug/contactsheet)                                    | A zoomable wall of UI states attached to a Next.js repo (below)                                                                      | 0     | No                                 |

Archived or stale: React Styleguidist (11k stars, last push January 2025), Docz, Fractal,
Pattern Lab, Vitebook, Preview.js, Vitro (was "storyboards").

Outside JavaScript:

| Tool                                                                       | For             | Notes                                                                  |
| -------------------------------------------------------------------------- | --------------- | ---------------------------------------------------------------------- |
| [Lookbook](https://github.com/lookbook-hq/lookbook)                        | Rails           | 1,101 stars, active. Previews with live controls from comment tags     |
| [Showcase](https://github.com/bullet-train-co/showcase)                    | Rails           | 132 stars. An engine mounted in the app; gem `showcase-rails`          |
| [Showkase](https://github.com/airbnb/Showkase)                             | Android Compose | 2.3k stars. Annotation processor, browser built into the app           |
| [Widgetbook](https://github.com/widgetbook/widgetbook)                     | Flutter         | 969 stars                                                              |
| [storyboard](https://github.com/rodydavis/storyboard)                      | Flutter         | 202 stars. "See and test all your screens at once". Dormant since 2023 |
| [lookbook](https://github.com/dioxus-community/lookbook)                   | Dioxus (Rust)   | 46 stars                                                               |
| [django-lookbook](https://github.com/rails-inspire-django/django-lookbook) | Django          | 25 stars                                                               |

Theme preview boards, which show fixed demo boards for tuning a theme and not your own
components: [tweakcn](https://github.com/jnsahaj/tweakcn) (10.7k stars) and shadcn's own create
page. The two shadcn boards in the demo here come from that create page.

### Worth studying

- **contactsheet** is the closest to the first idea for this project. `npx contactsheet` starts
  a shell on its own port, proxies the running `next dev`, injects a board route into the app
  folder while the tool runs, and lays out each export of `design/**/*.artboard.tsx` on a
  zoomable wall. It still renders in the app's own dev server, so Tailwind, fonts, providers
  and server components are real, and nothing has to be kept out of the production build.
  Its `init` scans `components/ui` and writes a draft board for each component.
- **Astrobook** shows how to mount at a subpath of the host site.
- **storyless** runs inside the app for the same reason this did: authentication, fetching,
  state and themes work without being set up twice.
- **Storybook's portable stories** (`composeStories` in `@storybook/react`) is its official way
  to render a story outside Storybook. It is documented for tests (Vitest, Jest, Playwright),
  not for a page. `src/csf.tsx` here does the same job with no Storybook at runtime.

## Stories defined in the component

The question: can a story live in the component's own file, by a decorator, a comment tag or
something generated, so there is one file to keep?

| Technique                       | Who does it                                                                                                                                | How                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Decorator on the component      | [ng-prism](https://dev.to/dyingangel666/why-i-built-ng-prism-an-angular-native-storybook-alternative-with-zero-story-files-1ip7) (Angular) | A `@Showcase` decorator on the component class lists the variants. The TypeScript compiler API finds them at build time                  |
| Comment tags                    | [Lookbook](https://github.com/lookbook-hq/lookbook) (Rails)                                                                                | YARD-style tags such as `@param` and `@label` become labels and live controls. The comments sit on a preview class, not on the component |
| Block inside the component file | [vue-styleguidist](https://vue-styleguidist.github.io/docs/Documenting)                                                                    | A `<docs>` block in the `.vue` file holds the examples                                                                                   |
| Markdown beside the component   | [React Styleguidist](https://react-styleguidist.js.org/docs/documenting/)                                                                  | Code fences in a `Readme.md` next to the component become live playgrounds. Doc comments give the description and the props table        |
| Inferred from types             | Storybook                                                                                                                                  | Controls come from the TypeScript props. The stories are still written by hand                                                           |
| Scaffolded                      | [contactsheet](https://github.com/Bearisbug/contactsheet)                                                                                  | Scans `components/ui` and writes a draft board per component                                                                             |

From memory and not confirmed in the search: Showkase reads Compose's `@Preview` functions in
the component's own file, and Preview.js rendered a component with no stories by inventing
props from its types.

No tool was found that does this for React from comments, and none that generates a variant
matrix from `cva` definitions.

Three ways to get there in React:

- **Generate from the variants.** Read each component's `cva` variants and union props and
  render every combination, with nothing to write. This fits "see the whole system at once"
  best.
- **Tags in doc comments.** A decorator-like JSDoc tag on the component (as ng-prism and
  Lookbook do), or JSX in an `@example` block, extracted at build time. Code in a comment gets
  no type checking or editor help unless the extractor writes real files.
- **An export in the component file.** Real code, but a client component ships everything in
  its file, so it needs a strip step.

The direction agreed for this project: tags or a decorator in the component for the simple
cases, generated variants from `cva`, and a ride-along stories file where a story needs other
components or sample data that would not fit in a comment.

Built so far: the variants of each `cva`, drawn as a generated story, and two tags in a
comment (`@stylebook` lists a component that has no stories file, `@sample` sets the text put
inside it). The README's "Generated variants" has how it works. Not built: variants from a
prop's union type, a way to name the parent a part needs, and examples in a doc comment.

## The name

The name is `stylebook`, chosen on 30 December 2026 from the ones below. Until then it was
`showcase`, the name the first site's page had.

### showcase

| Where                                                                   | State                                                                                                |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| npm `showcase`                                                          | Taken. Abandoned since 2013 (v0.4.0, 77 downloads a week), unrelated purpose                         |
| npm `@showcase/*`                                                       | No packages published under it. Whether the scope is registered was not confirmed                    |
| GitHub org `showcase`                                                   | Taken since 2012, one repo                                                                           |
| [`@krutoo/showcase`](https://github.com/krutoo/showcase)                | Same job: "Build tool agnostic Storybook alternative", React, active (v0.10.1, 543 downloads a week) |
| [bullet-train-co/showcase](https://github.com/bullet-train-co/showcase) | Same job for Rails                                                                                   |
| [Airbnb Showkase](https://github.com/airbnb/Showkase)                   | Same job for Android Compose                                                                         |
| npm `react-showcase`, `showcase-ui`                                     | Taken, both dead                                                                                     |
| npm `next-showcase`                                                     | Unpublished in 2020                                                                                  |
| npm `showcase-kit`, `showcasejs`, `showcase-js`, `showcased`            | Not found on npm. GitHub not checked                                                                 |

On GitHub, "showcase" in a repo name almost always means a demo app, so the word is hard to
search for.

### Three candidates looked at closely

Scoped npm packages included.

| Name           | Projects like this one with that name | Everything else with the name |
| -------------- | ------------------------------------- | ----------------------------- |
| `lookbook`     | Three, one of them well known         | Little                        |
| `storyboard`   | Three or four, none dominant          | A lot: 74 npm packages        |
| `coloringbook` | One dead project                      | Nothing on npm                |

**lookbook.** The Rails previewer (1,101 stars, active), the Dioxus one (46 stars) and
django-lookbook (25 stars). The name has become the generic word for a Storybook-style tool
outside JavaScript. On npm, `lookbook`, `react-lookbook` and the `@lookbook` scope are taken by
empty or test packages.

**storyboard.** The Flutter tool above (202 stars, dormant); Vitro, a dead React Storybook
alternative that was called "storyboards" and whose CLI is still on npm as `vitrine`;
`@deluxeowl/storyboard`, active (647 downloads a week), which lays out one React screen per
state of a user journey on a canvas; `react-storyboard`, dead since 2016. Xcode calls its UI
layout files storyboards. Most of the 74 npm packages and nearly all the top GitHub repos are
film and AI-video storyboarding tools. No one owns the name, but it would be hard to find.

**coloringbook.** One similar project, [schalkventer/coloringbook](https://github.com/schalkventer/coloringbook),
an opinionated Storybook setup for React with 3 stars and nothing since 2022. No npm package
has `coloringbook` in its name. The rest of GitHub is literal coloring books. Its weakness as
a name: it suggests color only, not components and type.

### showroom and stylebook

Looked at on 29 December 2026, on npm and GitHub. Neither has a popular JavaScript project, and
`stylebook` was the one chosen.
Both unscoped npm names are taken by dead packages.

| Name        | Projects like this one with that name                                                                                                                                                                                                                                                                                                                                                             | Everything else with the name                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `showroom`  | [OpusCapita/react-showroom-client](https://github.com/OpusCapita/react-showroom-client), a catalog of React components (241 stars, dead since 2019). [react-showroom](https://github.com/malcolm-kee/react-showroom), component docs from markdown (45 stars, last release 2023, 341 downloads a week). `showroom` itself, for web components (88 stars, dead). `@ofzza/showroom`, new and active | SHOWROOM, a Japanese live-streaming service, which is most of GitHub's results. Car and 3D showrooms                 |
| `stylebook` | `@ivaninvladimir/vue-stylebook`, a living style guide for Vue (2026, small). [stylebooks/stylebook](https://github.com/stylebooks/stylebook), theming for Storybook docs (10 stars). Peiiii/stylebook, a catalog of UI styles (4 stars)                                                                                                                                                           | The AP Stylebook, the journalists' style guide. Liferay's Style Books and Citrix's StyleBooks, both product features |

### Other names checked

As an unscoped npm name and as a GitHub repo name.

| Name            | The pun                                        | npm                                                            | GitHub                           |
| --------------- | ---------------------------------------------- | -------------------------------------------------------------- | -------------------------------- |
| `popupbook`     | A storybook where things stand up off the page | Free                                                           | Nothing notable                  |
| `boardbook`     | The chunky kids' book, and the boards          | Free                                                           | Nothing notable                  |
| `picture-book`  | A storybook that is all pictures               | Free with the hyphen. `picturebook` is a dead Storybook helper | Nothing notable                  |
| `wholestory`    | See the whole story at once                    | Free                                                           | Nothing notable                  |
| `showdonttell`  | The writing rule. Keeps "show"                 | Free                                                           | Not checked                      |
| `storybored`    | A jab at Storybook                             | Free                                                           | A small AI storyboarding app     |
| `storyless`     | No stories                                     | Free                                                           | Taken by the same idea (above)   |
| `contact-sheet` | Every frame at once                            | Free with the hyphen. `contactsheet` is the tool above         | Photo tools                      |
| `lighttable`    | Every slide at once                            | Free                                                           | The Light Table IDE, 11.7k stars |
| `diorama`       |                                                | Free                                                           | Two 3D projects near 1k stars    |

Also free on npm when checked: `storywall`, `shortstory`, `plotless`, `nostory`, `swatches`,
`showbook`, `open-book`, `talltale`, `allatonce`, `eyespy`, `illustrated`, `tableofcontents`,
`frontispiece`.

Taken on npm: `swatchbook`, `sketchbook`, `scrapbook`, `flipbook`, `specimen`, `vitrine`,
`showroom`, `tearsheet`, `omnibus`, `kitchensink`, `moodboard`, `bookshelf`, `anthology`,
`chapbook`, `stylebook`, `patternbook`, `samplebook`, `openbook`, `bookcase`, `pinboard`,
`corkboard`, `storytime`, `pageturner`, `endpaper`, `flyleaf`.

## Sources

- [Storybook 8 vs Ladle vs Histoire 2026](https://www.pkgpulse.com/guides/storybook-8-vs-ladle-vs-histoire-2026)
- [Storybook vs Ladle vs React Cosmos guide](https://www.pistack.xyz/posts/storybook-vs-ladle-vs-react-cosmos-self-hosted-component-workshop-guide-2026/)
- [Portable stories in Vitest](https://storybook.js.org/docs/api/portable-stories/portable-stories-vitest)
- [Headless Storybook with Lit](https://jamesiv.es/blog/frontend/javascript/2026/03/13/headless-storybook-with-lit/)
- [Why I built ng-prism](https://dev.to/dyingangel666/why-i-built-ng-prism-an-angular-native-storybook-alternative-with-zero-story-files-1ip7)
- [React Styleguidist: documenting components](https://react-styleguidist.js.org/docs/documenting/)
- [vue-styleguidist: documenting components](https://vue-styleguidist.github.io/docs/Documenting)
- [Lookbook](https://github.com/lookbook-hq/lookbook)
- [Astrobook on npm](https://npmjs.com/package/astrobook)
- [krutoo/showcase](https://github.com/krutoo/showcase)
- [bullet-train-co/showcase](https://github.com/bullet-train-co/showcase)
- [Bearisbug/contactsheet](https://github.com/Bearisbug/contactsheet)
- [jnsahaj/tweakcn](https://github.com/jnsahaj/tweakcn)
