import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const root = import.meta.dirname;

// the library's own tests, and the demo's: every one of its stories renders
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^@aoxborrow\/stylebook\/scan$/,
        replacement: path.join(root, 'packages/stylebook/src/scan/index.ts'),
      },
      {
        find: /^@aoxborrow\/stylebook\/(.+)$/,
        replacement: path.join(root, 'packages/stylebook/src/$1'),
      },
      {
        find: /^@aoxborrow\/stylebook$/,
        replacement: path.join(root, 'packages/stylebook/src/index.ts'),
      },
      { find: /^@\//, replacement: `${path.join(root, 'demo')}/` },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['packages/**/*.test.{ts,tsx}', 'demo/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**'],
  },
});
