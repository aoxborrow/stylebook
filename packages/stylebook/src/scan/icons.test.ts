import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readSources } from './files.ts';
import { customIcons, familyIcons, importedNames, isAside } from './icons.ts';

const lucide = {
  id: 'lucide',
  label: 'Lucide',
  package: 'lucide-react',
  skip: ['Icon', 'LucideIcon', 'LucideProps', 'IconNode', 'LucideProvider'],
};
const config = { patterns: ['patterns'], icons: { dir: 'components/icons', families: [lucide] } };

describe('importedNames', () => {
  test('reads the names of an import, over lines and with either quote', () => {
    const source = `
      import { MoonIcon, SunIcon } from 'lucide-react';
      import {
        CheckIcon,
        XIcon,
      } from "lucide-react";
    `;
    expect(importedNames(source, 'lucide-react')).toEqual([
      'MoonIcon',
      'SunIcon',
      'CheckIcon',
      'XIcon',
    ]);
  });

  test('takes the name the package exports, and no types', () => {
    const source = `
      import { Check as Tick, type LucideIcon } from 'lucide-react';
      import type { LucideProps } from 'lucide-react';
    `;
    expect(importedNames(source, 'lucide-react')).toEqual(['Check']);
  });

  test('reads one package only', () => {
    const source = `import { MoonIcon } from 'lucide-react/dynamic';\nimport { cn } from 'cn';`;
    expect(importedNames(source, 'lucide-react')).toEqual([]);
  });
});

describe('isAside', () => {
  test('stories, patterns, stylebook files and scripts are no part of the site', () => {
    expect(isAside('components/ui/button.stories.tsx', config)).toBe(true);
    expect(isAside('patterns/shadcn/board.tsx', config)).toBe(true);
    expect(isAside('app/stylebook/patterns/Bento.tsx', config)).toBe(true);
    expect(isAside('app/debug/page.dev.tsx', config)).toBe(true);
    expect(isAside('scripts/ui-add.ts', config)).toBe(true);
    expect(isAside('stylebook.config.ts', config)).toBe(true);
    expect(isAside('components/BackendStatus.tsx', config)).toBe(false);
    expect(isAside('app/page.tsx', config)).toBe(false);
  });
});

describe('familyIcons', () => {
  const sources = [
    {
      file: 'components/BackendStatus.tsx',
      source: `import { MoonIcon, SunIcon } from 'lucide-react';`,
    },
    {
      file: 'components/ui/button.stories.tsx',
      source: `import { MoonIcon, PlusIcon, type LucideIcon } from 'lucide-react';`,
    },
    { file: 'lib/icon.ts', source: `import { Icon, createLucideIcon } from 'lucide-react';` },
  ];

  test('lists each icon once, by name, with the files that import it', () => {
    expect(familyIcons(lucide, sources, config)).toEqual([
      {
        name: 'MoonIcon',
        files: ['components/BackendStatus.tsx', 'components/ui/button.stories.tsx'],
        siteFiles: 1,
      },
      { name: 'PlusIcon', files: ['components/ui/button.stories.tsx'], siteFiles: 0 },
      { name: 'SunIcon', files: ['components/BackendStatus.tsx'], siteFiles: 1 },
    ]);
  });
});

describe('customIcons', () => {
  test('lists every file in the icons folder, used or not, however it is imported', () => {
    const sources = [
      { file: 'components/icons/Logo.tsx', source: 'export function Logo() {}' },
      { file: 'components/icons/Spare.tsx', source: 'export function Spare() {}' },
      { file: 'components/icons/Mark.tsx', source: 'export function Mark() {}' },
      { file: 'components/icons/Logo.stories.tsx', source: `import '@/components/icons/Logo';` },
      { file: 'components/icons/nested/Deep.tsx', source: '' },
      { file: 'app/page.tsx', source: `import { Logo } from '@/components/icons/Logo';` },
      { file: 'components/Header.tsx', source: `import { Mark } from './icons/Mark';` },
    ];
    expect(customIcons(sources, config)).toEqual([
      {
        name: 'Logo',
        files: ['app/page.tsx', 'components/icons/Logo.stories.tsx'],
        siteFiles: 1,
      },
      { name: 'Mark', files: ['components/Header.tsx'], siteFiles: 1 },
      { name: 'Spare', files: [], siteFiles: 0 },
    ]);
  });
});

describe('readSources', () => {
  test('reads the source files and leaves out tests, types and what is installed', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-'));
    const write = (file: string) => {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), '');
    };
    for (const file of [
      'app/page.tsx',
      'components/ui/button.stories.tsx',
      'components/Thing.test.tsx',
      'css.d.ts',
      'node_modules/lucide-react/index.ts',
      '.next/server/page.ts',
      'dist/index.js',
      'lib/utils.ts',
    ]) {
      write(file);
    }
    expect(readSources(root).map(source => source.file)).toEqual([
      'app/page.tsx',
      'components/ui/button.stories.tsx',
      'lib/utils.ts',
    ]);
    fs.rmSync(root, { recursive: true });
  });
});
