import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { check } from '../checks.ts';
import { resolveConfig } from './config.ts';
import { scan } from './index.ts';
import { scanPages } from './pages.ts';
import { scanTypography } from './typography.ts';

describe('scanPages', () => {
  test('gives each page of the config an address from its label, and two of one label their own', () => {
    const config = resolveConfig('.', {
      pages: [
        { label: 'Tool colors', file: 'stylebook/ToolColors.tsx', section: 'colors' },
        { label: 'Voice', file: 'stylebook/Voice.tsx' },
        { label: 'Voice', file: 'stylebook/Voice2.tsx' },
      ],
    });
    expect(scanPages(config)).toEqual([
      {
        slug: 'tool-colors',
        label: 'Tool colors',
        file: 'stylebook/ToolColors.tsx',
        section: 'colors',
      },
      { slug: 'voice', label: 'Voice', file: 'stylebook/Voice.tsx', section: undefined },
      { slug: 'voice-2', label: 'Voice', file: 'stylebook/Voice2.tsx', section: undefined },
    ]);
  });

  test('a project with none has none', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-'));
    expect((await scan(root)).pages).toEqual([]);
    fs.rmSync(root, { recursive: true });
  });
});

describe('a page is no use of a component', () => {
  test('a component only a page and its stories import is an orphan', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pages-'));
    const write = (file: string, source: string) => {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), source);
    };
    write('components/Swatch.tsx', 'export function Swatch() {\n  return <i />;\n}\n');
    write(
      'components/Swatch.stories.tsx',
      "import { Swatch } from '@/components/Swatch';\nexport default { title: 'Colors/Swatch', component: Swatch };\nexport const Default = {};\n"
    );
    write(
      'stylebook/ToolColors.tsx',
      "import { Swatch } from '@/components/Swatch';\nexport default function ToolColors() {\n  return <Swatch />;\n}\n"
    );
    const pages = [{ label: 'Tools', file: 'stylebook/ToolColors.tsx' }];
    expect((await check(root, { pages })).map(problem => [problem.rule, problem.file])).toEqual([
      ['orphan', 'components/Swatch.tsx'],
    ]);
    fs.rmSync(root, { recursive: true });
  });
});

describe('the prose classes', () => {
  test('are the ones the config names, each with an anchor of its own', () => {
    const config = resolveConfig('.', {
      typography: {
        prose: [
          { name: 'Prose', className: 'site-prose' },
          { name: 'Prose, small', className: 'site-prose-sm', short: true },
          { name: 'Prose', className: 'prose' },
        ],
      },
    });
    expect(scanTypography(config, []).prose).toEqual([
      { id: 'prose', label: 'Prose', className: 'site-prose', short: undefined },
      { id: 'prose-small', label: 'Prose, small', className: 'site-prose-sm', short: true },
      { id: 'prose-2', label: 'Prose', className: 'prose', short: undefined },
    ]);
  });

  test("default to the typography plugin's, where the project has it", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'prose-'));
    expect(scanTypography(resolveConfig(root), []).prose).toEqual([]);
    fs.writeFileSync(
      path.join(root, 'package.json'),
      JSON.stringify({ devDependencies: { '@tailwindcss/typography': '^0.5.0' } })
    );
    expect(scanTypography(resolveConfig(root), []).prose).toEqual([
      { id: 'prose', label: 'Prose', className: 'prose dark:prose-invert', short: undefined },
    ]);
    fs.rmSync(root, { recursive: true });
  });
});
