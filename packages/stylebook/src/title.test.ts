import type { Manifest } from './manifest.ts';
import { pageName, pageTitle } from './title.ts';

const manifest = {
  title: 'Acme',
  categories: [{ name: 'Data display', slug: 'data-display', components: [] }],
  colors: [
    { slug: 'tailwind', label: 'Tailwind', palettes: [], tokens: [] },
    { slug: 'tokens', label: 'Tokens', palettes: [], tokens: [] },
  ],
  pages: [{ slug: 'voice', label: 'Voice', file: 'Voice.tsx' }],
} as unknown as Manifest;

describe('pageTitle', () => {
  test('names each page of the stylebook, and the first by the stylebook alone', () => {
    expect(pageTitle(manifest, '/')).toBe('Acme');
    expect(pageTitle(manifest, '/patterns')).toBe('Patterns · Acme');
    expect(pageTitle(manifest, '/typography/')).toBe('Typography · Acme');
    expect(pageTitle(manifest, '/components/data-display')).toBe('Data display · Acme');
    expect(pageTitle(manifest, '/colors/tokens')).toBe('Tokens · Colors · Acme');
    expect(pageTitle(manifest, '/pages/voice')).toBe('Voice · Acme');
  });

  test("the colors' own address is the first of their pages", () => {
    expect(pageName(manifest, '/colors')).toBe('Tailwind · Colors');
  });

  test('an address the stylebook does not have is not found', () => {
    expect(pageName(manifest, '/components/nothing')).toBe('Not found');
    expect(pageName(manifest, '/patterns/extra')).toBe('Not found');
    expect(pageName(manifest, '/elsewhere')).toBe('Not found');
  });
});
