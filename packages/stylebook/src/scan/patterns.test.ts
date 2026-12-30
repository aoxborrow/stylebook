import { patternsFrom } from './patterns.ts';

describe('patternsFrom', () => {
  test('takes the files named <Name>.pattern.tsx, in the order of their paths', () => {
    expect(
      patternsFrom([
        'patterns/shadcn/Shadcn02.pattern.tsx',
        'patterns/shadcn/board.tsx',
        'patterns/app/AppShell.pattern.tsx',
        'patterns/shadcn/Shadcn01.pattern.tsx',
        'patterns/notes.md',
      ])
    ).toEqual([
      { id: 'app-shell', name: 'App Shell', file: 'patterns/app/AppShell.pattern.tsx' },
      { id: 'shadcn-01', name: 'Shadcn 01', file: 'patterns/shadcn/Shadcn01.pattern.tsx' },
      { id: 'shadcn-02', name: 'Shadcn 02', file: 'patterns/shadcn/Shadcn02.pattern.tsx' },
    ]);
  });

  test('two files of one name keep ids of their own', () => {
    expect(
      patternsFrom(['patterns/a/Cards.pattern.tsx', 'patterns/b/Cards.pattern.tsx']).map(
        pattern => pattern.id
      )
    ).toEqual(['cards', 'cards-2']);
  });
});
