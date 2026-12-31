import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// what ESLint is here for: the mistakes the type checker and Prettier leave. Types are checked
// first (yarn lint runs tsc before this), and formatting is Prettier's alone, so the rules
// that would argue with it are off (eslint-config-prettier). A warning fails the run as an
// error does (--max-warnings 0): `error` says a bug, `warn` says a preference

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/.astro/**',
      '**/next-env.d.ts',
      '**/stylebook-static/**',
      '.yarn/**',
      // other sessions' worktrees, which are checkouts of their own
      '.claude/**',
      // stock shadcn components and boards, as their sources wrote them
      'demo/components/ui/**',
      'examples/astro/src/components/ui/**',
      'demo/patterns/shadcn/**',
      'demo/hooks/**',
      // generated from Lucide (yarn workspace @aoxborrow/stylebook icons)
      'packages/stylebook/src/ui/icons.tsx',
    ],
  },
  {
    files: ['**/*.{ts,tsx,mts}'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat['recommended-latest'],
      prettier,
    ],
    languageOptions: {
      // each file is checked with the tsconfig nearest to it
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // a promise as an event handler is how React handlers are written
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      // a name that starts with an underscore is left unused on purpose
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],

      // preferences
      '@typescript-eslint/no-inferrable-types': 'warn',
      'padding-line-between-statements': [
        'warn',
        { blankLine: 'always', prev: 'import', next: '*' },
        { blankLine: 'any', prev: 'import', next: 'import' },
      ],

      // off on purpose
      '@typescript-eslint/require-await': 'off',
      '@typescript-eslint/no-redundant-type-constituents': 'off',
      '@typescript-eslint/no-duplicate-type-constituents': 'off',
    },
  },
  {
    // plain JavaScript has no types to check, and nothing else reads it
    files: ['**/*.{js,mjs,cjs}'],
    extends: [eslint.configs.recommended, prettier],
    languageOptions: { globals: globals.node },
  }
);
