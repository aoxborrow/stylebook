// what the scanner reads from a project and the showcase draws: plain data, so it crosses from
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
}

// a component in the showcase: one stories file, a place on its category's page
export interface ManifestComponent {
  // its anchor, the title as Storybook writes it in a story's id: layout-accountcard
  slug: string;
  name: string;
  // the file's whole title ('Layout/AccountCard') and its first part
  title: string;
  category: string;
  // the stories file, from the project's root: components/ui/button.stories.tsx
  path: string;
  // the component's own file, where it is beside its stories: components/ui/button.tsx
  file: string;
  // in the order they are written, which a module no longer has once it is loaded
  stories: ManifestStory[];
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
}

export interface IconUse {
  name: string;
  // the files that import it, the site's first
  files: string[];
  // how many of them are the site's: none means only stories, tests and showcase files use it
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

export interface Manifest {
  title: string;
  categories: ManifestCategory[];
  patterns: ManifestPattern[];
  icons: IconGroup[];
  colors: ColorPage[];
  typography: { sample: string; sections: TypeSection[] };
}
