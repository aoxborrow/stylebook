import { useEffect, useMemo, type ComponentType, type ReactNode } from 'react';
import type { Manifest } from '../manifest.ts';
import { pageTitle } from '../title.ts';
import { CHROME_FONT } from './Caption.tsx';
import { CategoryPage } from './CategoryPage.tsx';
import { ColorsPage } from './ColorsPage.tsx';
import { StylebookProvider, type Loaders } from './context.ts';
import { cx } from './cx.ts';
import { CustomPage } from './CustomPage.tsx';
import { IconsPage } from './IconsPage.tsx';
import { IndexPage } from './IndexPage.tsx';
import { buildNav, buildSearch, COMPONENTS, ICONS, PATTERNS, THEME, TYPOGRAPHY } from './nav.ts';
import { currentTheme, setTheme, THEME_STORAGE_KEY } from './panel.ts';
import { PatternsPage } from './PatternsPage.tsx';
import { Link, relativePath, RouterProvider, useHistoryRouter, type Router } from './router.tsx';
import { Shell } from './Shell.tsx';
import { ThemePage } from './ThemePage.tsx';
import { TypographyPage } from './TypographyPage.tsx';

export interface StylebookProps {
  // what the scanner read from the project (scan(), on a server or in a build)
  manifest: Manifest;
  // how to load a stories file, a pattern and a group of icons
  loaders: Loaders;
  // where the stylebook is mounted: '/stylebook'. Nothing when it has a site of its own
  basePath?: string;
  // the site's router, where it has one: the current pathname, and how to go to an address.
  // Without them the stylebook uses the browser's history itself
  pathname?: string;
  navigate?: (href: string) => void;
  // the theme switch, where the site has a theme system of its own. Without it the switch
  // sets a dark or a light class on <html> and remembers it
  onToggleTheme?: () => void;
  // a component around everything shown, for the providers the components need
  wrapper?: ComponentType<{ children: ReactNode }>;
  // the address of a page on the site's server that draws one story, for the stories only a
  // server can draw (an Astro component's): it is given ?file=, ?story= and ?theme=
  storyPage?: string;
}

function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_STORAGE_KEY, next);
  setTheme(next);
}

// the page a path is. What the tab is named for it is said apart (title.ts), where a server
// can say it too
function page(manifest: Manifest, path: string): { content: ReactNode } {
  if (path === COMPONENTS) return { content: <IndexPage /> };
  if (path === PATTERNS) return { content: <PatternsPage /> };
  if (path === TYPOGRAPHY) return { content: <TypographyPage /> };
  if (path === ICONS) return { content: <IconsPage /> };
  if (path === THEME) return { content: <ThemePage /> };
  const [, section, slug] = path.split('/');
  if (section === 'components') {
    // the categories keep the order of the first view and the side panel, which the links to
    // the ones before and after follow
    const index = manifest.categories.findIndex(category => category.slug === slug);
    const category = manifest.categories[index];
    if (category) {
      return {
        content: (
          <CategoryPage
            category={category}
            previous={manifest.categories[index - 1]}
            next={manifest.categories[index + 1]}
          />
        ),
      };
    }
  }
  if (section === 'pages') {
    const custom = manifest.pages.find(candidate => candidate.slug === slug);
    if (custom) return { content: <CustomPage page={custom} /> };
  }
  if (section === 'colors') {
    // the colors are on up to three pages, and their own address opens the first
    const colors = manifest.colors.find(candidate => candidate.slug === slug) ?? manifest.colors[0];
    if (colors && (slug === undefined || colors.slug === slug)) {
      return { content: <ColorsPage page={colors} /> };
    }
  }
  return {
    content: (
      <p
        className={cx(
          'sc:m-0 sc:text-[13px] sc:text-neutral-500 sc:dark:text-neutral-400',
          CHROME_FONT
        )}
      >
        Nothing is at this address.{' '}
        <Link to={COMPONENTS} className={cx('sc:text-inherit sc:underline')}>
          All components
        </Link>
      </p>
    ),
  };
}

function Routed({
  manifest,
  loaders,
  router,
  onToggleTheme,
  wrapper: Wrapper,
  storyPage,
}: Pick<StylebookProps, 'manifest' | 'loaders' | 'onToggleTheme' | 'wrapper' | 'storyPage'> & {
  router: Router;
}) {
  const sections = useMemo(() => buildNav(manifest), [manifest]);
  const search = useMemo(() => buildSearch(manifest), [manifest]);
  const value = useMemo(() => ({ manifest, loaders, storyPage }), [manifest, loaders, storyPage]);
  const { content } = page(manifest, router.path);
  const title = pageTitle(manifest, router.path);
  useEffect(() => {
    document.title = title;
  }, [title]);
  // the theme the switch last set, where the page's own script hasn't set it already
  useEffect(() => {
    if (onToggleTheme) return;
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') setTheme(stored);
  }, [onToggleTheme]);
  return (
    <RouterProvider value={router}>
      <StylebookProvider value={value}>
        <Shell
          title={manifest.title}
          sections={sections}
          search={search}
          onToggleTheme={onToggleTheme ?? toggleTheme}
        >
          {Wrapper ? <Wrapper>{content}</Wrapper> : content}
        </Shell>
      </StylebookProvider>
    </RouterProvider>
  );
}

function WithHistory(props: Omit<StylebookProps, 'pathname' | 'navigate'>) {
  const router = useHistoryRouter(props.basePath ?? '');
  return <Routed {...props} router={router} />;
}

// the stylebook: a project's design system in five parts (the components' stories on a page for
// each category, the patterns they make, the type, the icons, the colors and the theme's other
// scales), in a frame of its
// own: a floating button and the side panel it opens. Each page draws straight on the page
// background, with captions and nothing else around the components.
//
// It is one component for any React app. It reads no files and imports nothing of the project:
// the manifest says what there is, and the loaders bring the code
export function Stylebook({ pathname, navigate, basePath = '', ...props }: StylebookProps) {
  const router = useMemo(
    () =>
      pathname !== undefined && navigate
        ? { path: relativePath(pathname, basePath), base: basePath, navigate }
        : undefined,
    [pathname, navigate, basePath]
  );
  if (router) return <Routed {...props} router={router} />;
  return <WithHistory {...props} basePath={basePath} />;
}
