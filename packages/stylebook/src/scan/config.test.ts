import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveConfig } from './config.ts';

function project(tsconfig: string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'config-'));
  fs.writeFileSync(path.join(root, 'tsconfig.json'), tsconfig);
  return root;
}

describe('resolveConfig', () => {
  const roots: string[] = [];
  const resolve = (tsconfig: string) => {
    const root = project(tsconfig);
    roots.push(root);
    return resolveConfig(root);
  };
  afterAll(() => roots.forEach(root => fs.rmSync(root, { recursive: true })));

  test('reads the alias from a tsconfig whose globs look like comments', () => {
    // Astro's own tsconfig: "@/*" opens what "**/*" would close, read as a comment
    const config = resolve(`{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  },
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}`);
    expect(config.aliasDir).toBe('src');
    expect(config.stories).toEqual(['src/components']);
    expect(config.stock).toBe('src/components/ui');
  });

  test('still leaves out comments and trailing commas', () => {
    const config = resolve(`{
  // the project's alias
  "compilerOptions": {
    /* under src */
    "paths": { "@/*": ["./src/*"], },
  },
}`);
    expect(config.aliasDir).toBe('src');
  });

  test('looks for patterns at the root, and where the alias reaches', () => {
    expect(resolve(`{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }`).patterns).toEqual([
      'patterns',
      'src/patterns',
    ]);
    expect(resolve(`{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }`).patterns).toEqual([
      'patterns',
    ]);
  });
});
