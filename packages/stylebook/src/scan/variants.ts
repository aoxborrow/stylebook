import type { VariantDimension, VariantSet } from '../manifest.ts';
import { lineAt } from './files.ts';

// a component's variants, read from its file as text: each cva() call's variants, and the
// component that uses it. The stylebook draws them as a generated story, so a component's
// variants show with nothing written for them.
//
// The reading is of the text and not of the program: it follows the shape cva and shadcn's
// components are written in (a const, an object literal, a function at the top of the file),
// and a file written another way has no variants here

interface Entry {
  key: string;
  // the property's value, as written
  value: string;
}

// where a string, a template or a comment that starts at index ends: the index after it
function skipQuiet(text: string, index: number): number {
  const char = text[index];
  if (char === '"' || char === "'" || char === '`') {
    for (let at = index + 1; at < text.length; at++) {
      if (text[at] === '\\') at++;
      else if (text[at] === char) return at + 1;
    }
    return text.length;
  }
  if (char === '/' && text[index + 1] === '/') {
    const end = text.indexOf('\n', index);
    return end === -1 ? text.length : end;
  }
  if (char === '/' && text[index + 1] === '*') {
    const end = text.indexOf('*/', index + 2);
    return end === -1 ? text.length : end + 2;
  }
  return index;
}

const OPEN = '([{';
const CLOSE = ')]}';

// the text between a bracket and the one that closes it, given the index of the opening one.
// Brackets inside strings, templates and comments don't count
function inside(text: string, open: number): string | undefined {
  let depth = 0;
  for (let index = open; index < text.length; index++) {
    const after = skipQuiet(text, index);
    if (after !== index) {
      index = after - 1;
      continue;
    }
    if (OPEN.includes(text[index])) depth++;
    else if (CLOSE.includes(text[index]) && --depth === 0) return text.slice(open + 1, index);
  }
  return undefined;
}

// the properties of an object literal, given the text between its braces: each key with its
// value as written. Spreads and shorthand properties are left out
export function entries(body: string): Entry[] {
  const found: Entry[] = [];
  let depth = 0;
  let start = 0;
  const push = (end: number) => {
    const text = body.slice(start, end);
    const match = /^\s*(?:(['"])(.*?)\1|([\w$]+))\s*:\s*([\s\S]*)$/.exec(text);
    if (match) found.push({ key: match[2] ?? match[3], value: match[4].trim() });
  };
  for (let index = 0; index < body.length; index++) {
    const after = skipQuiet(body, index);
    if (after !== index) {
      // a comment between two properties is no part of the next one's key
      if (body[index] === '/' && body.slice(start, index).trim() === '') start = after;
      index = after - 1;
      continue;
    }
    if (OPEN.includes(body[index])) depth++;
    else if (CLOSE.includes(body[index])) depth--;
    else if (body[index] === ',' && depth === 0) {
      push(index);
      start = index + 1;
    }
  }
  push(body.length);
  return found;
}

const unquote = (value: string) => value.replace(/^(['"`])([\s\S]*)\1$/, '$2');
const object = (value: string | undefined) =>
  value?.startsWith('{') ? inside(value, 0) : undefined;

export interface CvaCall {
  // the name it is kept under: buttonVariants
  name: string;
  // the line the call is written on
  line: number;
  dimensions: VariantDimension[];
}

// every cva() call of a file that has variants: `const buttonVariants = cva(base, { variants })`
export function readCva(source: string): CvaCall[] {
  return [...source.matchAll(/\b(?:const|let|var)\s+([\w$]+)\s*=\s*cva\s*\(/g)].flatMap(match => {
    const args = inside(source, match.index + match[0].length - 1);
    if (args === undefined) return [];
    // the config is the first object among the arguments: the base before it is a string or a
    // list
    let config: string | undefined;
    for (let index = 0, depth = 0; index < args.length && config === undefined; index++) {
      const after = skipQuiet(args, index);
      if (after !== index) index = after - 1;
      else if (args[index] === '{' && depth === 0) config = inside(args, index);
      else if (OPEN.includes(args[index])) depth++;
      else if (CLOSE.includes(args[index])) depth--;
    }
    const top = entries(config ?? '');
    const variants = object(top.find(entry => entry.key === 'variants')?.value);
    const defaults = new Map(
      entries(object(top.find(entry => entry.key === 'defaultVariants')?.value) ?? '').map(
        entry => [entry.key, unquote(entry.value)]
      )
    );
    const dimensions = entries(variants ?? '').flatMap(dimension => {
      const values = entries(object(dimension.value) ?? '').map(entry => entry.key);
      return values.length === 0
        ? []
        : [{ prop: dimension.key, values, default: defaults.get(dimension.key) }];
    });
    return dimensions.length === 0
      ? []
      : [{ name: match[1], line: lineAt(source, match.index), dimensions }];
  });
}

interface Declared {
  name: string;
  // its text, from its first line to the line that closes it
  text: string;
  line: number;
}

// the components a file declares at its top level: a function or a const whose name starts
// with a capital, up to the line that closes it
export function declaredComponents(source: string): Declared[] {
  const starts = [
    ...source.matchAll(
      /^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\s+([A-Z][\w$]*)|const\s+([A-Z][\w$]*)\s*=)/gm
    ),
  ];
  return starts.map((match, index) => {
    const next = starts[index + 1]?.index ?? source.length;
    // a line that only closes: `}` or `)` or `});`, and not the `}: Props) {` of a signature
    const close = /\n[})]\)?;?[ \t]*(?=\n|$)/.exec(source.slice(match.index, next));
    const end = close ? match.index + close.index + close[0].length : next;
    return {
      name: match[1] ?? match[2],
      text: source.slice(match.index, end),
      line: lineAt(source, match.index),
    };
  });
}

// the names a file exports: `export function Button`, `export { Button, buttonVariants }`
export function exportedNames(source: string): Set<string> {
  const names = new Set<string>();
  for (const match of source.matchAll(
    /^export\s+(?:default\s+)?(?:async\s+)?(?:function|const|class)\s+([\w$]+)/gm
  )) {
    names.add(match[1]);
  }
  for (const match of source.matchAll(/^export\s*\{([^}]*)\}/gm)) {
    for (const name of match[1].split(',')) {
      // 'Button as Default' is exported as Default
      const exported = name
        .trim()
        .split(/\s+as\s+/)
        .at(-1);
      if (exported) names.add(exported);
    }
  }
  return names;
}

// the tags a component's file carries in a comment, which list it in the stylebook with no
// stories file:
//
//   // @stylebook Data display/Status badge   its title, as a stories file would give it. With
//                                            no slash it is the category, and the component
//                                            names it
//   // @sample Fixed                         the text put inside it
export function readTags(source: string): { title?: string; sample?: string } {
  const tag = (name: string) =>
    new RegExp(`^\\s*(?://|/?\\*+)\\s*@${name}[ \\t]+([^\\n]+?)\\s*(?:\\*/)?$`, 'm').exec(
      source
    )?.[1];
  return { title: tag('stylebook'), sample: tag('sample') };
}

// a file's variant sets: each cva with variants, for each exported component that calls it.
// file is the component's path from the project's root
export function readVariantSets(source: string, file: string): VariantSet[] {
  const exported = exportedNames(source);
  const components = declaredComponents(source).filter(component => exported.has(component.name));
  const { sample } = readTags(source);
  return readCva(source).flatMap(cva => {
    const call = new RegExp(`\\b${cva.name.replace(/\$/g, '\\$')}\\s*\\(`);
    return components
      .filter(component => call.test(component.text))
      .map(component => ({
        component: component.name,
        name: cva.name,
        source: `${file}:${String(cva.line)}`,
        dimensions: cva.dimensions,
        sample,
      }));
  });
}
