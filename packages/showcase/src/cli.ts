#!/usr/bin/env node
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { createServer, searchForWorkspaceRoot } from 'vite';
import { check } from './checks.ts';
import { LIBRARY_DIR, projectPlugins, showcase } from './vite.ts';

// showcase [folder]         the standalone server: the showcase of the project in that folder
//                           (default: this one), on a site of its own
//   --port <number>         default 6100
//   --host                  listen on every address, to open it from another device
//   --open                  open the browser
//   --cache-dir <folder>    where Vite keeps its cache. Default: node_modules/.showcase in the
//                           project
// showcase check [folder]   the rules the stories keep: exits 1 if one is broken

const HELP = `showcase [folder] [--port 6100] [--host] [--open] [--cache-dir <folder>]
showcase check [folder]`;

function parse(argv: string[]) {
  const flags = new Map<string, string | true>();
  const words: string[] = [];
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (!arg.startsWith('--')) words.push(arg);
    else if (['--port', '--cache-dir'].includes(arg)) flags.set(arg, argv[++index] ?? '');
    else flags.set(arg, true);
  }
  return { flags, words };
}

async function serve(root: string, flags: Map<string, string | true>) {
  const cacheDir = flags.get('--cache-dir');
  const server = await createServer({
    root,
    configFile: false,
    // every address is the showcase's page, which the plugin serves
    appType: 'custom',
    cacheDir: typeof cacheDir === 'string' ? path.resolve(cacheDir) : 'node_modules/.showcase',
    plugins: [...(await projectPlugins(root)), react(), showcase({ root, page: true })],
    resolve: {
      // the project's own import aliases (@/components/...)
      tsconfigPaths: true,
      // one React, the project's, for the showcase and what it shows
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

const { flags, words } = parse(process.argv.slice(2));
if (flags.has('--help')) console.log(HELP);
else if (words[0] === 'check') await runCheck(path.resolve(words[1] ?? '.'));
else await serve(path.resolve(words[0] ?? '.'), flags);
