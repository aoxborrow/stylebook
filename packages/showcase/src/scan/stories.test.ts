import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveConfig } from './config.ts';
import { compareCategories, readComponent, scanCategories } from './stories.ts';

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
    const categories = scanCategories(resolveConfig(root));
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
