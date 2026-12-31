import {
  componentDescription,
  patternDescription,
  storiesComponent,
  storiesDescription,
  stringAt,
} from './describe.ts';

describe('stringAt', () => {
  it('reads one literal, in any quotes', () => {
    expect(stringAt(`x: 'A trail of links.'`, 2)).toBe('A trail of links.');
    expect(stringAt('x: "It\\\'s a row."', 2)).toBe("It's a row.");
    expect(stringAt('x: `Two\n  lines.`', 2)).toBe('Two lines.');
  });

  it('joins the literals a + puts together', () => {
    expect(stringAt(`x:\n  'Rows and ' +\n  "columns."`, 2)).toBe('Rows and columns.');
  });

  it('reads nothing where a value is written', () => {
    expect(stringAt('x: DESCRIPTION', 2)).toBeUndefined();
    expect(stringAt('x: `A ${kind} row`', 2)).toBeUndefined();
    expect(stringAt(`x: 'A row, ' + kind`, 2)).toBeUndefined();
  });
});

describe('storiesDescription', () => {
  it('reads what the meta gives Storybook, on one line or over several', () => {
    expect(
      storiesDescription(
        `const meta = {\n  parameters: {\n    docs: { description: { component: 'A trail of links.' } },\n  },\n};`
      )
    ).toBe('A trail of links.');
    expect(
      storiesDescription(
        `parameters: {\n  docs: {\n    description: {\n      component:\n        'Rows and columns.',\n    },\n  },\n}`
      )
    ).toBe('Rows and columns.');
  });

  it('leaves a story its own description', () => {
    expect(
      storiesDescription(
        `export const Open = { parameters: { docs: { description: { story: 'Open.' } } } };`
      )
    ).toBeUndefined();
  });

  it('reads the doc comment above the meta where the meta gives none', () => {
    expect(
      storiesDescription(
        `import x from 'x';\n\n/**\n * A button.\n * It is pressed.\n */\nconst meta = {};`
      )
    ).toBe('A button. It is pressed.');
    expect(storiesDescription(`/** A card. */\nexport default { title: 'Card' };`)).toBe('A card.');
    expect(storiesDescription(`// a card\nconst meta = {};`)).toBeUndefined();
  });
});

describe('componentDescription', () => {
  const source = `/** Not this one. */\nfunction Part() {}\n\n/**\n * A status with a dot.\n * @stylebook Labels\n */\nexport function StatusBadge() {}\n\n// a note\nexport const Plain = () => null;`;

  it('reads the doc comment above the component, without its tags', () => {
    expect(componentDescription(source, 'StatusBadge')).toBe('A status with a dot.');
    expect(componentDescription(source, 'Part')).toBe('Not this one.');
  });

  it('reads no other comment', () => {
    expect(componentDescription(source, 'Plain')).toBeUndefined();
    expect(componentDescription(source, 'Status')).toBeUndefined();
  });

  it('finds the component a stories file is for', () => {
    expect(
      storiesComponent(`const meta = {\n  title: 'Labels/Badge',\n  component: Badge,\n};`)
    ).toBe('Badge');
  });
});

describe('patternDescription', () => {
  it('reads the comment that stands by itself after the imports', () => {
    expect(
      patternDescription(
        `'use client';\n\nimport {\n  Card,\n} from '@/components/ui/card';\nimport { Row } from './Row';\n\n// Data table: rows and columns of comparable records under headers,\n// optionally sortable\n\n// the rows\nconst ROWS = [];\n\nexport default function DataTablePattern() {}`,
        'Data Table'
      )
    ).toBe('Rows and columns of comparable records under headers, optionally sortable');
  });

  it('prefers the comment on top of the default export', () => {
    expect(
      patternDescription(
        `import x from 'x';\n\n// a note on the file\n\n/** The settings page, whole. */\nexport default function Settings() {}`,
        'Settings'
      )
    ).toBe('The settings page, whole.');
  });

  it('reads the first paragraph of a long comment', () => {
    expect(
      patternDescription(
        `// the first board, as a pattern:\n// 33 cards of made-up UI.\n//\n// The cards are copied.\nexport default function Board() {}`,
        'Board'
      )
    ).toBe('The first board, as a pattern: 33 cards of made-up UI.');
  });

  it('keeps a first word that is not the name', () => {
    expect(
      patternDescription(`// one screen: most of the components\n\nconst A = 1;`, 'Bento')
    ).toBe('One screen: most of the components');
  });

  it('reads no comment that is about a piece of code, or for a tool', () => {
    expect(
      patternDescription(`import x from 'x';\n\n// the rows\nconst ROWS = [];`, 'Rows')
    ).toBeUndefined();
    expect(
      patternDescription(
        `/* eslint-disable no-console */\n\nimport x from 'x';\n\nconst A = 1;`,
        'A'
      )
    ).toBeUndefined();
    expect(
      patternDescription(
        `// the icons\nimport { A } from 'icons';\n\nexport default function P() {}`,
        'P'
      )
    ).toBeUndefined();
  });
});
