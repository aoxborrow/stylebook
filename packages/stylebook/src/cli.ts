#!/usr/bin/env node
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { createServer, searchForWorkspaceRoot } from 'vite';
import { check } from './checks.ts';
import { loadConfig, resolveConfig } from './scan/config.ts';
import { copyable, copyStories } from './scan/copy.ts';
import { LIBRARY_DIR, projectPlugins, stylebook } from './vite.ts';

// stylebook [folder]         the standalone server: the stylebook of the project in that folder
//                           (default: this one), on a site of its own
//   --port <number>         default 6100
//   --host                  listen on every address, to open it from another device
//   --open                  open the browser
//   --cache-dir <folder>    where Vite keeps its cache. Default: node_modules/.stylebook in the
//                           project
// stylebook check [folder]   the rules the stories keep: exits 1 if one is broken
// stylebook copy <name...>   copy the package's stories for a stock component into the project,
//                           beside the component, to change them there: stylebook copy button
//   --all                   every stock component shown with the package's stories
//   --force                 replace stories the project already has
//   --root <folder>         the project's folder. Default: this one

const HELP = `stylebook [folder] [--port 6100] [--host] [--open] [--cache-dir <folder>]
stylebook check [folder]
stylebook copy <name...> [--all] [--force] [--root <folder>]`;

function parse(argv: string[]) {
  const flags = new Map<string, string | true>();
  const words: string[] = [];
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (!arg.startsWith('--')) words.push(arg);
    else if (['--port', '--cache-dir', '--root'].includes(arg)) flags.set(arg, argv[++index] ?? '');
    else flags.set(arg, true);
  }
  return { flags, words };
}

async function serve(root: string, flags: Map<string, string | true>) {
  const cacheDir = flags.get('--cache-dir');
  const server = await createServer({
    root,
    configFile: false,
    // every address is the stylebook's page, which the plugin serves
    appType: 'custom',
    cacheDir: typeof cacheDir === 'string' ? path.resolve(cacheDir) : 'node_modules/.stylebook',
    plugins: [...(await projectPlugins(root)), react(), stylebook({ root, page: true })],
    resolve: {
      // the project's own import aliases (@/components/...)
      tsconfigPaths: true,
      // one React, the project's, for the stylebook and what it shows
      dedupe: ['react', 'react-dom'],
    },
    server: {
      port: Number(flags.get('--port') ?? 6100),
      host: flags.has('--host') ? true : undefined,
      open: flags.has('--open'),
      fs: { allow: [searchForWorkspaceRoot(root), LIBRARY_DIR] },
    },
  });
  await server.listen();
  server.printUrls();
}

async function runCheck(root: string) {
  const problems = await check(root);
  for (const problem of problems) {
    console.log(`${problem.file}\n  ${problem.rule}: ${problem.message}`);
  }
  console.log(problems.length === 0 ? 'No problems.' : `\n${String(problems.length)} problems.`);
  process.exitCode = problems.length === 0 ? 0 : 1;
}

const COPIED = {
  'copied': 'copied',
  'exists': 'already has stories (use --force to replace them)',
  'no-component': 'is not a stock component of this project',
  'no-stories': 'has no stories in the package',
};

async function runCopy(root: string, names: string[], flags: Map<string, string | true>) {
  const config = resolveConfig(root, await loadConfig(root));
  const wanted = flags.has('--all') ? copyable(config) : names;
  if (wanted.length === 0) {
    console.log(
      flags.has('--all')
        ? "No stock component is shown with the package's stories."
        : 'Name a component, or pass --all: stylebook copy button'
    );
    process.exitCode = flags.has('--all') ? 0 : 1;
    return;
  }
  const results = copyStories(config, wanted, flags.has('--force'));
  for (const result of results) console.log(`${result.file}: ${COPIED[result.status]}`);
  process.exitCode = results.every(result => result.status === 'copied') ? 0 : 1;
}

const { flags, words } = parse(process.argv.slice(2));
if (flags.has('--help')) console.log(HELP);
else if (words[0] === 'check') await runCheck(path.resolve(words[1] ?? '.'));
else if (words[0] === 'copy') {
  const root = flags.get('--root');
  await runCopy(path.resolve(typeof root === 'string' ? root : '.'), words.slice(1), flags);
} else await serve(path.resolve(words[0] ?? '.'), flags);
