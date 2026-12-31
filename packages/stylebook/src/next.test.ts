import { devPageExtensions } from './next.ts';

describe('devPageExtensions', () => {
  it('adds the dev endings under the dev server', () => {
    expect(devPageExtensions('phase-development-server')).toEqual([
      'tsx',
      'ts',
      'jsx',
      'js',
      'dev.tsx',
      'dev.ts',
      'dev.jsx',
      'dev.js',
    ]);
  });

  it('leaves them out of a build, and of a production server', () => {
    expect(devPageExtensions('phase-production-build')).toEqual(['tsx', 'ts', 'jsx', 'js']);
    expect(devPageExtensions('phase-production-server')).toEqual(['tsx', 'ts', 'jsx', 'js']);
  });

  it("keeps an app's own endings", () => {
    expect(devPageExtensions('phase-development-server', ['tsx', 'mdx'])).toEqual([
      'tsx',
      'mdx',
      'dev.tsx',
      'dev.mdx',
    ]);
    expect(devPageExtensions('phase-production-build', ['tsx', 'mdx'])).toEqual(['tsx', 'mdx']);
  });
});
