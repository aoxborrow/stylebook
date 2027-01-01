import React from 'react';

// reads a stories file (Component Story Format 3, the format Storybook reads) without
// Storybook: its default export names the component and its title, and each named export is
// one story. The stylebook and a project's stories test render stories through this, so a
// stories file needs nothing from Storybook at runtime, only its types. A project with no
// Storybook takes the types from here (Meta, StoryObj)

type Args = Record<string, unknown>;

export interface StoryContext {
  id: string;
  title: string;
  name: string;
  args: Args;
  parameters: Record<string, unknown>;
  globals: Record<string, unknown>;
}

export type Decorator = (Story: React.ComponentType, context: StoryContext) => React.ReactNode;

interface Annotations {
  args?: Args;
  argTypes?: Record<string, unknown>;
  parameters?: Record<string, unknown>;
  decorators?: Decorator | Decorator[];
  render?: (args: Args, context: StoryContext) => React.ReactNode | Node;
  slot?: string;
  slots?: Record<string, string>;
  tags?: string[];
}

interface MetaAnnotations extends Annotations {
  title?: string;
  component?: React.ElementType;
  includeStories?: string[] | RegExp;
  excludeStories?: string[] | RegExp;
}

interface StoryExport extends Annotations {
  name?: string;
  storyName?: string;
}

export interface StoriesModule {
  default: MetaAnnotations;
  [exportName: string]: unknown;
}

// the types a stories file is written with, in the shape of Storybook's own, for a project
// that doesn't have Storybook installed:
//
//   const meta = { title: 'Actions and forms/Button', component: Button } satisfies Meta<typeof Button>;
//   export default meta;
//   type Story = StoryObj<typeof meta>;
type PropsOf<T> =
  T extends React.JSXElementConstructor<infer P>
    ? P
    : T extends keyof React.JSX.IntrinsicElements
      ? React.JSX.IntrinsicElements[T]
      : Args;

interface TypedAnnotations<P> {
  args?: Partial<P>;
  // Storybook's controls for the args. The stylebook has no controls and leaves these alone
  argTypes?: Record<string, unknown>;
  parameters?: Record<string, unknown>;
  decorators?: Decorator | Decorator[];
  // what the story draws: an element, or markup for a component that is no React component (a
  // CSS class, a custom element): a string of HTML, or a DOM node
  render?: (args: P, context: StoryContext) => React.ReactNode | Node;
  // for a story the site's server draws (an Astro component's): the markup that goes inside
  // the component, and the markup for its named slots, each by the slot's name
  slot?: string;
  slots?: Record<string, string>;
  tags?: string[];
}

export interface Meta<T = React.ElementType> extends TypedAnnotations<PropsOf<T>> {
  title?: string;
  component?: T;
  includeStories?: string[] | RegExp;
  excludeStories?: string[] | RegExp;
}

// a story of a file whose default export is M (StoryObj<typeof meta>), or of a component
export interface StoryObj<M = unknown> extends TypedAnnotations<
  M extends { component?: infer C } ? PropsOf<C> : PropsOf<M>
> {
  name?: string;
}

export interface Story {
  id: string;
  exportName: string;
  name: string;
  parameters: Record<string, unknown>;
  tags: string[];
  // the story as a component, with its args, render function and decorators applied
  Component: React.ComponentType;
}

export interface StoriesFile {
  // the whole title ("Actions and forms/Button"), its first part and its last
  title: string;
  category: string;
  name: string;
  parameters: Record<string, unknown>;
  stories: Story[];
}

// Storybook's story name from an export name: "AllVariants" reads "All Variants"
export function storyNameFromExport(exportName: string): string {
  return exportName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-zA-Z])([0-9])/g, '$1 $2')
    .replace(/_/g, ' ')
    .trim()
    .replace(/^./, first => first.toUpperCase());
}

// text as part of an id or an anchor: "Data display" is data-display
export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// a story's id, as Storybook writes it: its file's title and its export's name, in kebab case
// ("Layout/AccountCard" and WithAction make layout-accountcard--with-action, and Ipv6 ends ipv-6)
export const storyId = (title: string, exportName: string) =>
  `${slug(title)}--${slug(storyNameFromExport(exportName))}`;

// a story Storybook keeps out of its sidebar: one tagged '!dev', by itself or by its file. Such
// stories are there to be run as tests, not looked at, and the stylebook leaves them out too.
// The later tag wins, so a story can take back a tag its file removes
export function isHidden(tags: string[]): boolean {
  const last = tags.findLast(tag => tag === 'dev' || tag === '!dev');
  return last === '!dev';
}

// markup a story gives in place of an element: a string that opens with a tag, or a DOM node.
// It is put on the page as it is, in a box that takes no part in the layout. A script inside it
// doesn't run: what the markup needs to work (a custom element's definition) is what the
// stories file imports
const isMarkup = (value: unknown): value is string | Node =>
  (typeof value === 'string' && value.trimStart().startsWith('<')) ||
  (typeof Node !== 'undefined' && value instanceof Node);

function Markup({ content }: { content: string | Node }) {
  const host = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const node = host.current;
    if (!node) return;
    if (typeof content === 'string') node.innerHTML = content;
    else node.replaceChildren(content);
  }, [content]);
  return <div ref={host} style={{ display: 'contents' }} data-stylebook-markup="" />;
}

const list = <T,>(value: T | T[] | undefined): T[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const matches = (filter: string[] | RegExp, exportName: string) =>
  Array.isArray(filter) ? filter.includes(exportName) : filter.test(exportName);

function isStoryExport(
  meta: MetaAnnotations,
  exportName: string,
  value: unknown
): value is StoryExport {
  if (exportName === 'default' || exportName === '__esModule') return false;
  if (meta.includeStories && !matches(meta.includeStories, exportName)) return false;
  if (meta.excludeStories && matches(meta.excludeStories, exportName)) return false;
  return typeof value === 'object' && value !== null;
}

export function readStories(
  module: StoriesModule,
  globals: Record<string, unknown> = {}
): StoriesFile {
  const meta = module.default;
  const title = meta.title ?? '';
  const parts = title.split('/');
  const file: StoriesFile = {
    title,
    category: parts.length > 1 ? parts[0] : '',
    name: parts[parts.length - 1],
    parameters: meta.parameters ?? {},
    stories: [],
  };

  for (const [exportName, value] of Object.entries(module)) {
    if (!isStoryExport(meta, exportName, value)) continue;
    const tags = [...(meta.tags ?? []), ...(value.tags ?? [])];
    if (isHidden(tags)) continue;
    const name = value.name ?? value.storyName ?? storyNameFromExport(exportName);
    const context: StoryContext = {
      id: storyId(title, exportName),
      title,
      name,
      args: { ...meta.args, ...value.args },
      parameters: { ...meta.parameters, ...value.parameters },
      globals,
    };
    const render = value.render ?? meta.render;
    const Component = meta.component;
    const Undecorated = () => {
      if (!render) return Component ? <Component {...context.args} /> : null;
      const drawn = render(context.args, context);
      return isMarkup(drawn) ? <Markup content={drawn} /> : <>{drawn}</>;
    };
    // a story's own decorators sit inside its file's, the first of each list innermost
    const Decorated = [
      ...list(value.decorators),
      ...list(meta.decorators),
    ].reduce<React.ComponentType>((Inner, decorator) => {
      const Outer = () => <>{decorator(Inner, context)}</>;
      return Outer;
    }, Undecorated);
    Decorated.displayName = `Story(${title}: ${name})`;
    file.stories.push({
      id: context.id,
      exportName,
      name,
      parameters: context.parameters,
      tags,
      Component: Decorated,
    });
  }
  return file;
}
