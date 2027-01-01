import type { ComponentType } from 'react';
import { readStories, type StoriesFile, type Story } from '../csf.tsx';
import type { ManifestCategory, ManifestComponent } from '../manifest.ts';
import { Boundary, ERROR } from './Boundary.tsx';
import { CHROME_FONT, ItemCaption, NameCaption, PageTitle } from './Caption.tsx';
import { useLoaded, useScrollToHash, useStylebook, type Loaded } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';
import { Description } from './Description.tsx';
import { KIND_ICONS } from './kinds.ts';
import { categoryHref, variantsId } from './nav.ts';
import { Link } from './router.tsx';
import { ServerStory } from './ServerStory.tsx';
import { Variants } from './Variants.tsx';

// a story's layout, as Storybook reads it: centered (the default here) sits in a row with the
// component's other stories, and padded or fullscreen takes the page's width
const isWide = (parameters: Record<string, unknown>) =>
  parameters.layout === 'padded' || parameters.layout === 'fullscreen';

// source is where the story is written: its stories file and the line of its export
function StoryCell({ story, source }: { story: Story; source: string }) {
  const wide = isWide(story.parameters);
  return (
    // at least wide enough for the end of its path: the file's name and the line
    <figure
      id={story.id}
      className={cx('sc:m-0 sc:max-w-full sc:min-w-28 sc:scroll-mt-16', wide && 'sc:w-full')}
    >
      <figcaption className={cx('sc:mb-1.5')}>
        <ItemCaption icon={KIND_ICONS.story} className={cx('sc:mb-1')}>
          {story.name}
        </ItemCaption>
        <CopyPath path={source} />
      </figcaption>
      <Boundary name={story.name}>
        <story.Component />
      </Boundary>
    </figure>
  );
}

const NOTE = cx(
  'sc:text-[13px] sc:leading-5 sc:text-neutral-500 sc:dark:text-neutral-400',
  CHROME_FONT
);

// a module's exports come sorted by name, so the stories are put back in the order they are
// written in, which the manifest has from the source
function inOrder(file: StoriesFile, component: ManifestComponent): Story[] {
  const order = component.stories.map(story => story.exportName);
  const place = (exportName: string) => {
    const index = order.indexOf(exportName);
    return index === -1 ? order.length : index;
  };
  return [...file.stories].sort((a, b) => place(a.exportName) - place(b.exportName));
}

type Module = Record<string, unknown>;

const isComponent = (value: unknown): value is ComponentType<Record<string, unknown>> =>
  typeof value === 'function' ||
  (typeof value === 'object' && value !== null && '$$typeof' in value);

function ComponentRow({
  component,
  loaded,
  module,
}: {
  component: ManifestComponent;
  // its stories file, where it has one
  loaded?: Loaded<StoriesFile>;
  // its own module, for the generated variants
  module?: Loaded<Module>;
}) {
  const lines = new Map(component.stories.map(story => [story.exportName, story.line]));
  // a stories file turns its component's generated variants off with
  // parameters: { variants: false }
  const generated =
    loaded?.value?.parameters.variants === false || (component.path && !loaded?.value)
      ? []
      : component.variants;
  return (
    <div
      id={component.slug}
      className={cx(
        'sc:grid sc:scroll-mt-16 sc:gap-x-8 sc:gap-y-3 sc:border-0 sc:border-t sc:border-solid sc:border-neutral-200 sc:py-6 sc:@4xl:grid-cols-[11rem_minmax(0,1fr)] sc:dark:border-neutral-800'
      )}
    >
      {/* may be narrower than its description, which is cut to the room there is */}
      <div className={cx('sc:min-w-0')}>
        <NameCaption icon={KIND_ICONS.component}>{component.name}</NameCaption>
        {component.description && (
          <Description text={component.description} className={cx('sc:mt-1')} />
        )}
        <CopyPath path={component.file} wrap className={cx('sc:mt-1')} />
      </div>
      <div className={cx('sc:flex sc:min-w-0 sc:flex-wrap sc:items-start sc:gap-x-8 sc:gap-y-6')}>
        {loaded?.error && <div className={ERROR}>{loaded.error}</div>}
        {/* stories the site's server draws: listed from the manifest, since the browser can't
            load their file */}
        {component.renderer === 'astro' &&
          component.stories.map(story => (
            <ServerStory
              key={story.id}
              id={story.id}
              name={story.name}
              file={story.file ?? component.path ?? ''}
              exportName={story.exportName}
              source={story.file ?? `${component.path ?? ''}:${String(story.line)}`}
              layout={component.layout}
            />
          ))}
        {loaded?.value &&
          inOrder(loaded.value, component).map(story => (
            <StoryCell
              key={story.id}
              story={story}
              source={`${component.path ?? ''}:${String(lines.get(story.exportName) ?? 1)}`}
            />
          ))}
        {generated.map(set => {
          const Shown = module?.value?.[set.component];
          return (
            isComponent(Shown) && (
              <Variants
                key={variantsId(component, set)}
                id={variantsId(component, set)}
                set={set}
                Component={Shown}
                // a component with no stories file is here because its own file asks
                strict={component.path === undefined}
              />
            )
          );
        })}
      </div>
    </div>
  );
}

function Neighbor({ to, back }: { to?: ManifestCategory; back?: boolean }) {
  if (!to) return <span />;
  return (
    <Link
      to={categoryHref(to)}
      className={cx(NOTE, 'sc:no-underline sc:hover:text-black sc:dark:hover:text-white')}
    >
      {back ? `← ${to.name}` : `${to.name} →`}
    </Link>
  );
}

// a category's page: every story of each of its components, bare on the page. The stories files
// load when the page opens, each from a chunk of its own, so the page carries one category
export function CategoryPage({
  category,
  previous,
  next,
}: {
  category: ManifestCategory;
  previous?: ManifestCategory;
  next?: ManifestCategory;
}) {
  const { loaders } = useStylebook();
  const files = useLoaded(
    category.components.flatMap(component =>
      component.renderer === 'astro' ? [] : (component.path ?? [])
    ),
    async file => readStories(await loaders.stories(file))
  );
  // the components' own modules, for the ones with variants to generate
  const modules = useLoaded<Module>(
    category.components
      .filter(component => loaders.component && component.variants.length > 0)
      .map(component => component.file),
    async file => (await loaders.component?.(file)) ?? {}
  );
  useScrollToHash(files !== undefined && modules !== undefined);

  const stories = category.components.reduce(
    (count, component) => count + component.stories.length,
    0
  );
  return (
    <>
      <PageTitle>{category.name}</PageTitle>
      <div className={cx(NOTE, 'sc:mt-1 sc:mb-8')}>
        {category.components.length} components · {stories} stories
      </div>
      {category.components.map(component => (
        <ComponentRow
          key={component.slug}
          component={component}
          loaded={
            component.path === undefined || component.renderer === 'astro'
              ? undefined
              : files?.[component.path]
          }
          module={modules?.[component.file]}
        />
      ))}
      <nav
        className={cx(
          'sc:flex sc:items-baseline sc:justify-between sc:gap-4 sc:border-0 sc:border-t sc:border-solid sc:border-neutral-200 sc:pt-4 sc:dark:border-neutral-800'
        )}
      >
        <Neighbor to={previous} back />
        <Neighbor to={next} />
      </nav>
    </>
  );
}
