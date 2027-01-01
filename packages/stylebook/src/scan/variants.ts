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

// props that are a choice of words but not of how the component looks
const NOT_A_LOOK = new Set(['type', 'dir', 'role', 'lang', 'target', 'rel', 'name', 'id']);

const WORD = `(?:'[^'\\n]*'|"[^"\\n]*")`;
const UNION = new RegExp(`([A-Za-z_$][\\w$]*)\\??\\s*:\\s*(${WORD}(?:\\s*\\|\\s*${WORD})+)`, 'g');

// the variants a component has without a cva: the props its signature types as a choice of
// words, `size?: 'default' | 'sm'`, with the default its parameters give (`size = 'default'`).
// Only what is written in the signature itself is read: a type named there and declared
// elsewhere is not followed
export function readUnionProps(
  component: Declared
): { line: number; dimensions: VariantDimension[] } | undefined {
  const open = component.text.indexOf('(');
  const signature = open === -1 ? undefined : inside(component.text, open);
  if (signature === undefined) return undefined;
  const found = [...signature.matchAll(UNION)].filter(match => !NOT_A_LOOK.has(match[1]));
  const dimensions = found.map(match => ({
    prop: match[1],
    values: [...match[2].matchAll(new RegExp(WORD, 'g'))].map(word => unquote(word[0])),
    default: new RegExp(`\\b${match[1]}\\s*=\\s*(${WORD})`).exec(signature)?.[1],
  }));
  if (dimensions.length === 0) return undefined;
  const before = component.text.slice(0, open + 1 + found[0].index);
  return {
    line: component.line + before.split('\n').length - 1,
    dimensions: dimensions.map(({ default: written, ...dimension }) => ({
      ...dimension,
      default: written === undefined ? undefined : unquote(written),
    })),
  };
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
//   // @description A small label.           what it is, which bejamas/ui writes in each of its
//                                            components
export function readTags(source: string): {
  title?: string;
  sample?: string;
  description?: string;
} {
  const tag = (name: string) =>
    new RegExp(`^\\s*(?://|/?\\*+)\\s*@${name}[ \\t]+([^\\n]+?)\\s*(?:\\*/)?$`, 'm').exec(
      source
    )?.[1];
  return { title: tag('stylebook'), sample: tag('sample'), description: tag('description') };
}

// where a name used as `<Name.Part>` comes from: the module its import names
function importedFrom(source: string, name: string): string | undefined {
  const bound = new RegExp(`(?:\\bas\\s+|[{,]\\s*)${name}\\s*[,}]|\\*\\s+as\\s+${name}\\b`);
  for (const match of source.matchAll(/^import\s+([^;]*?)\s+from\s+['"]([^'"]+)['"]/gm)) {
    if (bound.test(match[1])) return match[2];
  }
  return undefined;
}

// the packages whose components come in parts that only work inside their root
const PRIMITIVES = /^(?:@base-ui(?:-components)?\/|@radix-ui\/|radix-ui$)/;

// a hook the file declares that throws: useSidebar, which needs its provider above it
function throwingHooks(source: string): Set<string> {
  const starts = [
    ...source.matchAll(
      /^(?:export\s+)?(?:function\s+(use[A-Z][\w$]*)|const\s+(use[A-Z][\w$]*)\s*=)/gm
    ),
  ];
  return new Set(
    starts.flatMap(match => {
      const close = /\n[})]\)?;?[ \t]*(?=\n|$)/.exec(source.slice(match.index));
      const text = source.slice(match.index, close ? match.index + close.index : undefined);
      return /\bthrow\b/.test(text) ? [match[1] ?? match[2]] : [];
    })
  );
}

// whether a component only works with a parent around it, as far as its text says. Drawn by
// itself it throws, and though the page leaves it off, the error is still reported (React logs
// it, and Next.js shows it over the page), so its variants are not generated. Two signs:
//
//   - it renders a part of a primitive and not the primitive's root: <SelectPrimitive.Trigger>
//     with no <SelectPrimitive.Root> beside it. A primitive is a name that ends in Primitive,
//     as shadcn imports them, or one imported from Base UI or Radix
//   - it calls a hook its own file declares, which throws without its provider: useSidebar()
export function needsParent(component: Declared, source: string): boolean {
  const parts = [...component.text.matchAll(/<([A-Z][\w$]*)\.([A-Z][\w$]*)/g)];
  const lonePart = parts.some(([, name, part]) => {
    if (part === 'Root' || part === 'Provider') return false;
    if (parts.some(([, other, root]) => other === name && root === 'Root')) return false;
    return name.endsWith('Primitive') || PRIMITIVES.test(importedFrom(source, name) ?? '');
  });
  if (lonePart) return true;
  const hooks = throwingHooks(source);
  return [...component.text.matchAll(/\b(use[A-Z][\w$]*)\s*\(/g)].some(match =>
    hooks.has(match[1])
  );
}

// a file's variant sets: each cva with variants, for each exported component that calls it,
// then the choices each exported component's own props give that no cva of its has. A
// component that needs a parent around it has none, unless all asks for every one (a component
// listed by a tag in its own file was asked for). file is the component's path from the
// project's root
export function readVariantSets(source: string, file: string, all = false): VariantSet[] {
  const exported = exportedNames(source);
  const components = declaredComponents(source).filter(
    component => exported.has(component.name) && (all || !needsParent(component, source))
  );
  const { sample } = readTags(source);
  const fromCva = readCva(source).flatMap(cva => {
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
  const fromProps = components.flatMap(component => {
    const props = readUnionProps(component);
    // a prop a cva of the component already has is the cva's to show
    const taken = new Set(
      fromCva
        .filter(set => set.component === component.name)
        .flatMap(set => set.dimensions.map(dimension => dimension.prop))
    );
    const dimensions = props?.dimensions.filter(dimension => !taken.has(dimension.prop)) ?? [];
    return props && dimensions.length > 0
      ? [
          {
            component: component.name,
            name: '',
            source: `${file}:${String(props.line)}`,
            dimensions,
            sample,
          },
        ]
      : [];
  });
  return [...fromCva, ...fromProps];
}
