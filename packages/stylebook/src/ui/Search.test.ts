import type { SearchEntry } from './nav.ts';
import { search } from './Search.tsx';

const entries: SearchEntry[] = [
  {
    kind: 'component',
    label: 'Avatar',
    href: '/a',
    path: 'Data display',
    text: 'A picture, or initials.',
  },
  { kind: 'component', label: 'Picture frame', href: '/b', path: 'Layout' },
  {
    kind: 'pattern',
    label: 'Team',
    href: '/c',
    path: 'Patterns',
    text: 'Every picture of the team.',
  },
  { kind: 'story', label: 'Fallback', href: '/d', path: 'Data display / Avatar' },
];

describe('search', () => {
  it('looks through descriptions, after names and places', () => {
    expect(search(entries, 'picture').results.map(entry => entry.label)).toEqual([
      'Picture frame',
      'Avatar',
      'Team',
    ]);
    expect(search(entries, 'initials').results.map(entry => entry.label)).toEqual(['Avatar']);
  });

  it('puts a match in a place before one in a description', () => {
    expect(search(entries, 'a').results.map(entry => entry.label)).toEqual([
      'Avatar',
      'Picture frame',
      'Team',
      'Fallback',
    ]);
  });
});
