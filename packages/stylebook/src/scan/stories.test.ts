import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveConfig } from './config.ts';
import { compareCategories, readComponent, scanCategories, scanComponents } from './stories.ts';

const SOURCE = `import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@/components/ui/button';

const meta = {
  title: 'Actions and forms/Button',
  component: Button,
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LinkVariant: Story = {
  name: 'Link',
  args: { variant: 'link' },
};

export const WithIcon: Story = { render: () => <Button /> };
`;

describe('readComponent', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stories-'));
  fs.mkdirSync(path.join(root, 'components/ui'), { recursive: true });
  fs.writeFileSync(path.join(root, 'components/ui/button.tsx'), '');
  afterAll(() => fs.rmSync(root, { recursive: true }));

  test('reads a stories file from its text: title, component file, stories and their lines', () => {
    expect(readComponent(root, 'components/ui/button.stories.tsx', SOURCE)).toEqual({
      slug: 'actions-and-forms-button',
      name: 'Button',
      title: 'Actions and forms/Button',
      category: 'Actions and forms',
      path: 'components/ui/button.stories.tsx',
      file: 'components/ui/button.tsx',
      stories: [
        {
          exportName: 'Default',
          name: 'Default',
          id: 'actions-and-forms-button--default',
          line: 12,
        },
        {
          exportName: 'LinkVariant',
          name: 'Link',
          id: 'actions-and-forms-button--link-variant',
          line: 14,
        },
        {
          exportName: 'WithIcon',
          name: 'With Icon',
          id: 'actions-and-forms-button--with-icon',
          line: 19,
        },
      ],
      variants: [],
    });
  });

  test("leaves out a story tagged '!dev', by itself or by its file", () => {
    const source = `const meta = { title: 'Layout/Card', tags: ['autodocs'] };
export default meta;
export const Default = {};
export const ShouldOpen = {
  name: 'when clicked, should open',
  tags: ["!dev", "!autodocs"],
  play: async () => {},
};
export const Wide = { args: { wide: true } };
`;
    const names = (text: string) =>
      readComponent(root, 'components/Card.stories.tsx', text).stories.map(
        story => story.exportName
      );
    expect(names(source)).toEqual(['Default', 'Wide']);
    // a file that hides all of its stories, and one that takes the tag back
    const hidden = source.replace("tags: ['autodocs']", "tags: ['!dev']").replace('"!dev", ', '');
    expect(names(hidden)).toEqual([]);
    expect(names(hidden.replace('{ args: { wide: true } }', "{ tags: ['dev'] }"))).toEqual([
      'Wide',
    ]);
  });

  test('a file with no title is named for its file, in no category', () => {
    const component = readComponent(
      root,
      'components/Card.stories.tsx',
      'export const Default = {};'
    );
    expect(component).toMatchObject({
      title: 'Card',
      category: 'Uncategorized',
      // no Card.tsx beside it
      file: 'components/Card.stories.tsx',
    });
  });
});

describe('scanCategories', () => {
  test("finds the stories files and groups them in the config's order", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'categories-'));
    const write = (file: string, title: string) => {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(
        path.join(root, file),
        `export default { title: '${title}' };\nexport const Default = {};\n`
      );
    };
    write('components/ui/button.stories.tsx', 'Actions and forms/Button');
    write('components/Card.stories.tsx', 'Layout/Card');
    write('components/ui/alert.stories.tsx', 'Feedback/Alert');
    write('components/Zed.stories.tsx', 'Zoo/Zed');
    write('components/node_modules/x/y.stories.tsx', 'Layout/Hidden');
    fs.writeFileSync(path.join(root, 'components/empty.stories.tsx'), 'export default {};');
    const categories = scanCategories(resolveConfig(root, { categories: ['Layout', 'Feedback'] }));
    expect(
      categories.map(category => [category.name, category.components.map(c => c.name)])
    ).toEqual([
      ['Layout', ['Card']],
      ['Feedback', ['Alert']],
      ['Actions and forms', ['Button']],
      ['Zoo', ['Zed']],
    ]);
    fs.rmSync(root, { recursive: true });
  });
});

describe('compareCategories', () => {
  test('keeps the order given, then the rest by name', () => {
    expect(
      ['Zoo', 'Feedback', 'Apple', 'Layout'].sort(compareCategories(['Layout', 'Feedback']))
    ).toEqual(['Layout', 'Feedback', 'Apple', 'Zoo']);
  });
});

describe('the stories the package ships', () => {
  // a project with shadcn's Base UI components, none of them with stories
  function project(files: Record<string, string>, style = 'base-vega') {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stock-'));
    const all = {
      'components.json': JSON.stringify({ style, aliases: { ui: '@/components/ui' } }),
      'package.json': '{}',
      ...files,
    };
    for (const [file, source] of Object.entries(all)) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), source);
    }
    return root;
  }
  const names = (root: string, config = {}) =>
    scanCategories(resolveConfig(root, config))
      .flatMap(category => category.components)
      .map(component => [component.name, component.path, component.file, component.stock]);

  test('stand in for a stock component that has no stories of its own', () => {
    const root = project({ 'components/ui/separator.tsx': '', 'components/ui/skeleton.tsx': '' });
    expect(names(root)).toEqual([
      [
        'Skeleton',
        '@aoxborrow/stylebook/stories/base/skeleton.stories.tsx',
        'components/ui/skeleton.tsx',
        true,
      ],
      [
        'Separator',
        '@aoxborrow/stylebook/stories/base/separator.stories.tsx',
        'components/ui/separator.tsx',
        true,
      ],
    ]);
    fs.rmSync(root, { recursive: true });
  });

  test("a project's own stories come first", () => {
    const root = project({
      'components/ui/separator.tsx': '',
      'components/ui/separator.stories.tsx': `export default { title: 'Mine/Separator' };\nexport const Default = {};\n`,
    });
    expect(names(root)).toEqual([
      [
        'Separator',
        'components/ui/separator.stories.tsx',
        'components/ui/separator.tsx',
        undefined,
      ],
    ]);
    fs.rmSync(root, { recursive: true });
  });

  test('are left out where the project lacks something a story imports', () => {
    // the card's stories also show a button and a badge, which this project doesn't have
    const root = project({ 'components/ui/card.tsx': '', 'components/ui/separator.tsx': '' });
    expect(names(root).map(([name]) => name)).toEqual(['Separator']);
    fs.rmSync(root, { recursive: true });
  });

  test('are for the Base UI components only, and can be turned off', () => {
    const radix = project({ 'components/ui/separator.tsx': '' }, 'new-york');
    expect(names(radix)).toEqual([]);
    const off = project({ 'components/ui/separator.tsx': '' });
    expect(names(off, { stockStories: false })).toEqual([]);
    fs.rmSync(radix, { recursive: true });
    fs.rmSync(off, { recursive: true });
  });

  test('find the components in a project that keeps them under src', () => {
    const root = project({
      'tsconfig.json': `{
  // the alias
  "compilerOptions": { "paths": { "@/*": ["./src/*"], }, },
}`,
      'src/components/ui/separator.tsx': '',
    });
    const config = resolveConfig(root);
    expect([config.aliasDir, config.stock, config.stories]).toEqual([
      'src',
      'src/components/ui',
      ['src/components'],
    ]);
    expect(names(root).map(([name, , file]) => [name, file])).toEqual([
      ['Separator', 'src/components/ui/separator.tsx'],
    ]);
    fs.rmSync(root, { recursive: true });
  });
});

describe("a component's description", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'described-'));
  fs.mkdirSync(path.join(root, 'components'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'components/Card.tsx'),
    '/** A bordered surface. */\nexport function Card() {}\n'
  );
  afterAll(() => fs.rmSync(root, { recursive: true }));
  const stories = (meta: string) =>
    `const meta = {\n  title: 'Layout/Card',\n  component: Card,${meta}\n};\nexport default meta;\nexport const Default = {};\n`;

  test("is what the stories file gives Storybook's docs", () => {
    expect(
      readComponent(
        root,
        'components/Card.stories.tsx',
        stories(`\n  parameters: { docs: { description: { component: 'Groups content.' } } },`)
      ).description
    ).toBe('Groups content.');
  });

  test('or else the doc comment above the component, in its own file', () => {
    expect(readComponent(root, 'components/Card.stories.tsx', stories('')).description).toBe(
      'A bordered surface.'
    );
  });

  test('and is left off where nothing says it', () => {
    fs.writeFileSync(path.join(root, 'components/Row.tsx'), 'export function Row() {}\n');
    expect(
      'description' in
        readComponent(root, 'components/Row.stories.tsx', stories('').replaceAll('Card', 'Row'))
    ).toBe(false);
  });
});

describe('a component that is no React component', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kinds-'));
  fs.mkdirSync(path.join(root, 'components'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'components/Callout.astro'),
    '---\n---\n<aside><slot /></aside>\n'
  );
  fs.writeFileSync(path.join(root, 'components/Chip.css'), '.chip {}\n');
  afterAll(() => fs.rmSync(root, { recursive: true }));

  test("an Astro component is the server's to draw, and has no generated variants", () => {
    const component = readComponent(
      root,
      'components/Callout.stories.ts',
      `import Callout from './Callout.astro';\nexport default { title: 'Feedback/Callout', component: Callout };\nexport const Note = {};\n`
    );
    expect(component.renderer).toBe('astro');
    expect(component.file).toBe('components/Callout.astro');
    expect(component.variants).toEqual([]);
    expect(component.stories.map(story => story.name)).toEqual(['Note']);
  });

  test('a stylesheet is the file of a component that is only a CSS class', () => {
    const component = readComponent(
      root,
      'components/Chip.stories.ts',
      `import './Chip.css';\nexport default { title: 'Data display/Chip' };\nexport const Default = { render: () => '<span class="chip">Draft</span>' };\n`
    );
    expect(component.renderer).toBeUndefined();
    expect(component.file).toBe('components/Chip.css');
    expect(component.variants).toEqual([]);
  });
});

describe('Astro components kept in folders', () => {
  const project = (files: Record<string, string>) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'folders-'));
    const all = {
      'tsconfig.json': '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
      ...files,
    };
    for (const [file, source] of Object.entries(all)) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), source);
    }
    return root;
  };
  const scanned = (files: Record<string, string>) => {
    const root = project(files);
    const components = scanComponents(resolveConfig(root));
    fs.rmSync(root, { recursive: true });
    return components;
  };
  // a component as fulldev/ui installs one, and an example of it
  const DIALOG = {
    'src/components/ui/dialog/index.ts': `export { default as Dialog } from "./dialog.astro"\n`,
    'src/components/ui/dialog/dialog.astro': '<div><slot /></div>\n',
    'src/components/ui/dialog/dialog-trigger.astro': '<button><slot /></button>\n',
  };
  const story = (from: string) =>
    `import { Dialog } from '${from}';\nexport default { title: 'Overlays/Dialog', component: Dialog };\nexport const Open = {};\n`;

  test("are the server's to draw, imported by the folder's index", () => {
    for (const [file, from] of [
      ['src/components/ui/dialog.stories.ts', '@/components/ui/dialog'],
      ['src/components/ui/dialog.stories.ts', './dialog'],
      ['src/components/ui/dialog/dialog.stories.ts', '.'],
    ]) {
      const [component] = scanned({ ...DIALOG, [file]: story(from) });
      expect(component.renderer).toBe('astro');
      expect(component.file).toBe('src/components/ui/dialog/dialog.astro');
    }
  });

  test('say what they are in their own file, where shadcn has no component of the name', () => {
    const marquee = {
      'src/components/ui/marquee/Marquee.astro':
        '---\n/**\n * @component Marquee\n * @description Scrolls its content sideways.\n */\n---\n<div><slot /></div>\n',
      'src/components/examples/marquee/marquee-demo.astro': '<p>Hi</p>\n',
    };
    expect(scanned(marquee)[0].description).toBe('Scrolls its content sideways.');
  });

  test('are found by a file named in capitals too, as bejamas/ui names them', () => {
    const [component] = scanned({
      'src/components/ui/dropdown-menu/index.ts': `export { default as DropdownMenu } from './DropdownMenu.astro';\n`,
      'src/components/ui/dropdown-menu/DropdownMenu.astro': '<div><slot /></div>\n',
      'src/components/ui/dropdown-menu.stories.ts': story('@/components/ui/dropdown-menu'),
    });
    expect(component.file).toBe('src/components/ui/dropdown-menu/DropdownMenu.astro');
  });

  test('a folder of React components is not', () => {
    const [component] = scanned({
      'src/components/ui/dialog/index.ts': `export { Dialog } from './dialog';\n`,
      'src/components/ui/dialog/dialog.tsx': 'export function Dialog() {}\n',
      'src/components/ui/dialog.stories.tsx': story('@/components/ui/dialog'),
    });
    expect(component.renderer).toBeUndefined();
  });

  test('a React component is not, whatever else its index passes on', () => {
    const files = {
      'src/components/kit/Button.tsx': 'export function Dialog() {}\n',
      'src/components/kit/Callout.astro': '<div><slot /></div>\n',
      'src/components/dialog.stories.tsx': story('./kit'),
    };
    const react = `export { Dialog } from './Button';\n`;
    const renderer = (index: string) =>
      scanned({ ...files, 'src/components/kit/index.ts': index })[0].renderer;
    for (const other of [
      `export type { Props } from './Callout.astro';\n`,
      `export { type Props } from './Callout.astro';\n`,
      `export { default as Callout } from './Callout.astro';\n`,
    ]) {
      expect(renderer(react + other)).toBeUndefined();
    }
    for (const own of [
      `export {\n  default as Dialog,\n  type Props,\n} from './Callout.astro';\n`,
      `import Dialog from './Callout.astro';\nexport { Dialog };\n`,
    ]) {
      expect(renderer(own)).toBe('astro');
    }
  });

  const EXAMPLES = {
    'src/components/examples/dialog/dialog-demo.astro': '<p>Demo</p>\n',
    'src/components/examples/dialog/dialog-no-close-button.astro': '<p>None</p>\n',
  };

  test('with no stories file, have their examples as stories, under the title shadcn has', () => {
    const [component, ...others] = scanned({ ...DIALOG, ...EXAMPLES });
    expect(others).toEqual([]);
    expect(component).toMatchObject({
      title: 'Overlays/Dialog',
      category: 'Overlays',
      renderer: 'astro',
      file: 'src/components/ui/dialog/dialog.astro',
      variants: [],
    });
    expect(component.description).toBeTruthy();
    expect(component.path).toBeUndefined();
    expect(component.stories).toEqual([
      {
        exportName: 'default',
        name: 'Demo',
        id: 'overlays-dialog--demo',
        line: 1,
        file: 'src/components/examples/dialog/dialog-demo.astro',
      },
      {
        exportName: 'default',
        name: 'No Close Button',
        id: 'overlays-dialog--no-close-button',
        line: 1,
        file: 'src/components/examples/dialog/dialog-no-close-button.astro',
      },
    ]);
  });

  test("are at their own width, but for a wide one of shadcn's and the project's own", () => {
    const example = (name: string) => ({
      [`src/components/ui/${name}/${name}.astro`]: '<div><slot /></div>\n',
      [`src/components/examples/${name}/${name}-demo.astro`]: '<p>Demo</p>\n',
    });
    const files = ['input', 'accordion', 'table', 'hero'].map(example);
    const layouts = scanned(Object.assign({}, ...files) as Record<string, string>).map(
      ({ name, layout }) => [name, layout]
    );
    expect(Object.fromEntries(layouts)).toEqual({
      Input: 'centered',
      // the package's are given a max-w-
      Accordion: 'centered',
      Table: undefined,
      Hero: undefined,
    });
  });

  test('a stories file says what to show in place of the examples', () => {
    const components = scanned({
      ...DIALOG,
      ...EXAMPLES,
      'src/components/ui/dialog.stories.ts': story('@/components/ui/dialog'),
    });
    expect(components.map(component => component.stories.map(({ name }) => name))).toEqual([
      ['Open'],
    ]);
  });

  test("stand in place of the package's stories for a stock React component", () => {
    const components = scanned({
      'components.json': '{ "style": "base-vega", "aliases": { "ui": "@/components/ui" } }',
      'src/components/ui/separator.tsx': 'export function Separator() {}\n',
      'src/components/examples/separator/separator-demo.astro': '<hr />\n',
    });
    expect(components.map(({ title, stories }) => [title, stories.length])).toEqual([
      ['Layout/Separator', 1],
    ]);
  });

  test("a project's own component names its category in its file", () => {
    const files = { 'src/components/examples/price-list/price-list-sale.astro': '<p>Sale</p>\n' };
    const own = 'src/components/price-list/price-list.astro';
    const [untitled] = scanned({ ...files, [own]: '<ul><slot /></ul>\n' });
    expect([untitled.title, untitled.category]).toEqual(['Price List', 'Uncategorized']);
    const [tagged] = scanned({
      ...files,
      [own]: '---\n// @stylebook Data display\n---\n<ul><slot /></ul>\n',
    });
    expect(tagged).toMatchObject({ title: 'Data display/Price List', file: own });
    expect(tagged.stories.map(({ name }) => name)).toEqual(['Sale']);
  });
});
