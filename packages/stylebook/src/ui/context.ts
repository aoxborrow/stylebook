import { createContext, useContext, useEffect, useState, type ComponentType } from 'react';
import type { StoriesModule } from '../csf.tsx';
import type { IconGroup, Manifest } from '../manifest.ts';

// how the stylebook gets a project's code. It knows the files only by their paths in the
// manifest, and the bundler has to see an import() written out to make a chunk of each, so the
// imports are the project's to write (or the Vite plugin's, which writes them from the config)
export interface Loaders {
  // a stories file's module, by its path from the project's root
  stories: (file: string) => Promise<StoriesModule>;
  // a component's own module, by its path from the project's root, for the variants the
  // stylebook generates. Without it they are left out
  component?: (file: string) => Promise<Record<string, unknown>>;
  // a pattern file's module, whose default export is the component
  pattern: (file: string) => Promise<{ default: ComponentType }>;
  // a group of icons, as components by their names: a package's exports, or the project's own
  // icons by their files' names
  icons?: (group: IconGroup) => Promise<Record<string, unknown>>;
  // the module of a page of the project's own, by its file's path from the project's root
  page?: (file: string) => Promise<Record<string, unknown>>;
}

export interface StylebookValue {
  manifest: Manifest;
  loaders: Loaders;
  // the address of the page that draws one story on the site's server
  storyPage?: string;
}

const StylebookContext = createContext<StylebookValue | null>(null);

export const StylebookProvider = StylebookContext.Provider;

export function useStylebook(): StylebookValue {
  const value = useContext(StylebookContext);
  if (!value) throw new Error('useStylebook is used outside <Stylebook>');
  return value;
}

export type Loaded<T> = { value?: T; error?: string };

// what a page loads when it opens, by a key each: every load is tried, and one that fails
// keeps its error in place of its value. Until they are all in, nothing is given
export function useLoaded<T>(
  keys: string[],
  load: (key: string) => Promise<T>
): Record<string, Loaded<T>> | undefined {
  const id = keys.join('\n');
  const [loaded, setLoaded] = useState<{ id: string; values: Record<string, Loaded<T>> }>();
  useEffect(() => {
    let live = true;
    void Promise.all(
      keys.map(key =>
        load(key).then(
          (value): [string, Loaded<T>] => [key, { value }],
          (error: unknown): [string, Loaded<T>] => [key, { error: String(error) }]
        )
      )
    ).then(entries => {
      if (live) setLoaded({ id, values: Object.fromEntries(entries) });
    });
    return () => {
      live = false;
    };
    // the keys by their text, and the loader as it was when they changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  // values loaded for other keys are the page before this one's
  return loaded?.id === id ? loaded.values : undefined;
}

// the address may name a place on the page (#layout-card), and where it sits is known only
// once what is above it has loaded. The page goes there as it opens too, where the place is
// already on it: what loads as it comes near the window is then what is near that place, and not
// the top of the page
export function useScrollToHash(ready: boolean) {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [ready]);
}
