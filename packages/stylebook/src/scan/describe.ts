// what a component or a pattern says of itself, read from where it is already written: the
// stylebook shows it under the name, and there is no other place to keep it

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim() || undefined;

const LITERAL =
  /\s*(?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\$]|\\[\s\S]|\$(?!\{))*)`)/y;
const PLUS = /\s*\+/y;

// a string as it is written at a place in a source: one literal, or several joined by +.
// Anything else there (a name, a template with a value in it) is not read
export function stringAt(source: string, from: number): string | undefined {
  const parts: string[] = [];
  let at = from;
  for (;;) {
    LITERAL.lastIndex = at;
    const match = LITERAL.exec(source);
    if (!match) return undefined;
    parts.push(match[1] ?? match[2] ?? match[3]);
    PLUS.lastIndex = LITERAL.lastIndex;
    if (!PLUS.test(source)) break;
    at = PLUS.lastIndex;
  }
  return tidy(
    parts
      .join('')
      .replace(/\\([\s\S])/g, (_, char: string) => ('nrt\n'.includes(char) ? ' ' : char))
  );
}

// a comment's words: its lines without their marks, and without the lines that are tags
// (@sample). With first, only its first paragraph: up to a line with no words on it
const commentText = (comment: string, first = false) => {
  const lines = comment
    .split('\n')
    .map(line => line.replace(/^\s*(?:\/\/+|\/\*+|\*+\/|\*)?\s?/, '').replace(/\s*\*+\/\s*$/, ''))
    .filter(line => !line.trimStart().startsWith('@'));
  const start = lines.findIndex(line => line.trim() !== '');
  const end = first ? lines.findIndex((line, at) => at > start && line.trim() === '') : -1;
  return tidy(lines.slice(Math.max(start, 0), end === -1 ? undefined : end).join(' '));
};

const DOC = String.raw`\/\*\*((?:(?!\*\/)[\s\S])*)\*\/[ \t]*\n`;

// a stories file's description of its component, as Storybook's docs read it:
//
//   parameters: { docs: { description: { component: 'A trail of links.' } } }
//
// or else the doc comment above its meta
export function storiesDescription(source: string): string | undefined {
  const written = /\bdescription:\s*\{\s*component:/.exec(source);
  if (written) return stringAt(source, written.index + written[0].length);
  const doc = new RegExp(`${DOC}(?:const meta\\b|export default\\b)`).exec(source);
  return doc ? commentText(doc[1]) : undefined;
}

// the component a stories file is for, by the name its meta gives: component: Button
export const storiesComponent = (source: string) =>
  /^\s*component:\s*([A-Z][\w$]*)/m.exec(source)?.[1];

// the doc comment above a component, in its own file
export function componentDescription(source: string, name: string): string | undefined {
  const doc = new RegExp(
    `${DOC}(?:export\\s+)?(?:default\\s+)?(?:async\\s+)?(?:function|const)\\s+${name.replace(/\$/g, '\\$')}\\b`
  ).exec(source);
  return doc ? commentText(doc[1]) : undefined;
}

// a comment for a tool and not for a reader
const FOR_A_TOOL = /^\s*(?:\/\/+|\/\*+)\s*(?:eslint|prettier|biome|istanbul|c8|v8|@ts-|@jsx|#)/;

// the comment that stands by itself before a file's code: after its imports, with a blank line
// under it. One written on top of a piece of code is about that piece, and is not read
function leadingComment(source: string): string | undefined {
  const lines = source.split('\n');
  for (let at = 0; at < lines.length; at++) {
    const line = lines[at].trim();
    if (line === '' || /^(['"])use \w+\1;?$/.test(line)) continue;
    if (/^import\b/.test(line)) {
      // an import over several lines ends on the line that names its module
      while (at < lines.length && !/(?:from\s+)?['"][^'"]+['"];?\s*$/.test(lines[at])) at++;
      continue;
    }
    const block = line.startsWith('/*');
    if (!block && !line.startsWith('//')) return undefined;
    const from = at;
    if (block) while (at < lines.length - 1 && !lines[at].includes('*/')) at++;
    else while (at < lines.length - 1 && lines[at + 1].trim().startsWith('//')) at++;
    const alone = at === lines.length - 1 || lines[at + 1].trim() === '';
    if (FOR_A_TOOL.test(lines[from])) continue;
    if (alone) return commentText(lines.slice(from, at + 1).join('\n'), true);
    // on top of an import it is about the import; on top of anything else, the code has begun
    if (!/^import\b/.test(lines[at + 1].trim())) return undefined;
  }
  return undefined;
}

const letters = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// a pattern's description: the first paragraph of the comment on top of its default export, or
// else of the one that stands by itself before its code. Where it opens with the pattern's own name and a colon
// ('Data table: rows and columns…'), the name is left off, since the page has it above
export function patternDescription(source: string, name: string): string | undefined {
  const above =
    /((?:^[ \t]*\/\/[^\n]*\n)+|^[ \t]*\/\*(?:(?!\*\/)[\s\S])*\*\/[ \t]*\n)export default\b/m.exec(
      source
    );
  const found = above ? commentText(above[1], true) : leadingComment(source);
  if (!found) return undefined;
  const named = /^([^:]{1,60}):\s+(.+)$/.exec(found);
  const text = named && letters(named[1]) === letters(name) ? named[2] : found;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
