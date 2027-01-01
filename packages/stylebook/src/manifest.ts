// what the scanner reads from a project and the stylebook draws: plain data, so it crosses from
// a server to a browser, or from a build step into a bundle, as JSON

export interface ManifestStory {
  // its export in the stories file: WithIcon
  exportName: string;
  // the name shown: the one the story gives itself, or its export read as words
  name: string;
  // its anchor, as Storybook writes a story's id: actions-and-forms-button--with-icon
  id: string;
  // the line its export is written on
  line: number;
  // the file it is, where a story is a whole file and not an export of a stories file: an
  // example of an Astro component
  file?: string;
}

// one thing a component's variants change: the prop, and the values it takes
export interface VariantDimension {
  // the prop, which is the variant's name in the cva: size
  prop: string;
  values: string[];
  // the value the cva's defaultVariants gives it
  default?: string;
}

// a component's variants, which the stylebook draws as a generated story: each value of each
// dimension, with nothing written for them. With no dimensions it is the component drawn once
export interface VariantSet {
  // the component's export in its file: Button
  component: string;
  // the cva the variants are read from: buttonVariants. Empty where there is none
  name: string;
  // where it is written: components/ui/button.tsx:8
  source: string;
  dimensions: VariantDimension[];
  // the text put inside the component, where its file says (@sample)
  sample?: string;
}

// a component in the stylebook: a place on its category's page, with the stories of its
// stories file, the variants read from its own file, or both
export interface ManifestComponent {
  // its anchor, the title as Storybook writes it in a story's id: layout-accountcard
  slug: string;
  name: string;
  // the file's whole title ('Layout/AccountCard') and its first part
  title: string;
  category: string;
  // what it is, in a sentence or two: what its stories file gives Storybook's docs
  // (parameters.docs.description.component), or the doc comment above its meta or above the
  // component itself
  description?: string;
  // its stories are drawn by the site's server and not in the browser: the stories file imports
  // an Astro component, or the stories are .astro files themselves, which only Astro can render
  renderer?: 'astro';
  // its stories are shown at their own width and not the page's: the examples of a component of
  // shadcn's, unless the package's stories of it are wide
  layout?: 'centered';
  // the stories file, from the project's root: components/ui/button.stories.tsx. A component
  // listed by a tag in its own file (@stylebook) has none, nor has one shown by its examples,
  // whose stories each name a file of their own. One shown with the package's own
  // stories has the name they are imported by:
  // @aoxborrow/stylebook/stories/base/button.stories.tsx
  path?: string;
  // its stories are the package's, for a stock component the project has written none for
  stock?: boolean;
  // the component's own file, where it is beside its stories: components/ui/button.tsx
  file: string;
  // in the order they are written, which a module no longer has once it is loaded
  stories: ManifestStory[];
  // the generated stories: one for each cva of the file that a component of it uses
  variants: VariantSet[];
}

// a category of components, on a page of its own
export interface ManifestCategory {
  name: string;
  slug: string;
  components: ManifestComponent[];
}

export interface ManifestPattern {
  // its anchor on the patterns page: app-shell
  id: string;
  // its name, read from the file's: AppShell.pattern.tsx is App Shell
  name: string;
  // the file, from the project's root
  file: string;
  // what it is: the comment on top of its default export, or the one that stands by itself
  // before its code
  description?: string;
}

export interface IconUse {
  name: string;
  // the files that import it, the site's first
  files: string[];
  // how many of them are the site's: none means only stories, tests and stylebook files use it
  siteFiles: number;
}

export interface IconGroup {
  id: string;
  label: string;
  // where its icons come from: a folder of the project, or a package
  source: string;
  // the project's own icons, a component a file, and not a package's
  custom: boolean;
  icons: IconUse[];
}

export interface Shade {
  // 50 to 950
  shade: string;
  // the color as it is written, and as a hex code (the nearest sRGB color, for one written in
  // oklch outside it)
  value: string;
  hex: string;
}

export interface Palette {
  name: string;
  // its anchor on its colors page
  id: string;
  // where it is written: a file, and the line where there is one
  source: string;
  shades: Shade[];
}

export interface Token {
  // background, muted-foreground
  name: string;
  // its anchor on the tokens page
  id: string;
  light: string;
  // only where the dark theme changes it
  dark?: string;
  // where the theme file sets it: app/theme.css:63
  source: string;
  // the color to paint it with: the token's variable, so it follows the theme
  paint: string;
}

export interface ColorPage {
  slug: string;
  label: string;
  palettes: Palette[];
  tokens: Token[];
}

// one step of a scale the theme sets, other than a color: a radius, a shadow, a space
export interface ThemeToken {
  // the step: lg
  name: string;
  // its anchor on its page: radius-lg
  id: string;
  // the Tailwind class that uses it (rounded-lg), which the page draws it with. One the theme
  // adds beyond Tailwind's own steps has no class the project's CSS is sure to hold, and is
  // drawn from its variable
  className?: string;
  // the variable: --radius-lg
  variable: string;
  // what the theme file sets it to, and what its dark theme does. One the theme leaves alone
  // has Tailwind's value, which only the page can read
  value?: string;
  dark?: string;
  // where the theme file sets it: app.css:42
  source?: string;
}

// a scale of the theme on a page of its own: the radii, the shadows, the spacing
export interface ThemeScale {
  slug: 'radius' | 'shadows' | 'spacing';
  label: string;
  // the one value the steps are worked out from, where there is one: --radius, --spacing
  base?: ThemeToken;
  tokens: ThemeToken[];
}

// one line of the typography page: a label, and the classes its sample is set in
export interface TypeSpecimen {
  name: string;
  className: string;
  // the sample's text, where it isn't the page's
  sample?: string;
}

export interface TypeSection {
  id: string;
  label: string;
  specimens: TypeSpecimen[];
}

// an article of the typography page set in one of the project's prose classes
export interface TypeProse {
  id: string;
  // Prose, small
  label: string;
  // the class on the article: prose, site-prose-sm
  className: string;
  // the start of the article only, where the class is for short text
  short?: boolean;
}

// the sections of the panel
export type SectionName = 'components' | 'patterns' | 'typography' | 'icons' | 'colors' | 'theme';

// a page of the project's own, which the config lists: a component in a file
export interface ManifestPage {
  // its address is /pages/<slug>
  slug: string;
  label: string;
  // the file, from the project's root, whose default export is the page (or the export named
  // as the file is)
  file: string;
  // the section of the panel that lists it. Without one it is under Pages, the last
  section?: SectionName;
}

export interface Manifest {
  title: string;
  categories: ManifestCategory[];
  patterns: ManifestPattern[];
  icons: IconGroup[];
  colors: ColorPage[];
  // the theme's other scales: radius, shadows, spacing
  scales: ThemeScale[];
  typography: { sample: string; prose: TypeProse[]; sections: TypeSection[] };
  pages: ManifestPage[];
}
