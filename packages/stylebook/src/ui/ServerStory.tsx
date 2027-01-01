import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ItemCaption } from './Caption.tsx';
import { useStylebook } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';
import { watchFrame } from './frame.ts';
import { KIND_ICONS } from './kinds.ts';
import { whenNear } from './near.ts';

const isDark = () => document.documentElement.classList.contains('dark');

// a frame's page in the theme of the page around it: the class the site's styles go by, and
// the color scheme, which has to match for the frame to stay see-through
function paint(root: HTMLElement, dark: boolean) {
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
}

// told when the page's theme changes, which is a class on <html>
function watchTheme(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

// the height each story had when it was last shown, kept while the stylebook is open, so a page
// gone back to is as long as it was. One not seen yet has the height of a button
const heights = new Map<string, number>();
const UNSEEN = 40;
// where the part of the page being read starts: a link puts what it goes to this far down
// (scroll-mt-16)
const READ_FROM = 64;

// a story only the site's server can draw (an Astro component's): the server's page for it,
// in a frame as tall as what it draws, loaded as it comes near the window. Its place keeps its
// height while it isn't. The frame is of the same site, so the stylebook reads its height and
// sets its theme itself
export function ServerStory({
  id,
  name,
  file,
  exportName,
  source,
  layout,
}: {
  id: string;
  name: string;
  // the file the story is in, a stories file or an example, and the story's export, which the
  // server's page is asked for
  file: string;
  exportName: string;
  // where the story is written: its stories file and line
  source: string;
  // 'centered' is a story at its own width, and without it one has the page's
  layout?: 'centered';
}) {
  const { storyPage } = useStylebook();
  const place = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const unwatch = useRef<() => void>(undefined);
  const loaded = useRef<() => void>(undefined);
  const key = `${file} ${exportName}`;
  const [height, setHeight] = useState(heights.get(key) ?? UNSEEN);
  const [near, setNear] = useState(false);
  const dark = useSyncExternalStore(watchTheme, isDark, () => true);
  // the theme the frame's page opens in: later changes are made in the page, not by loading it
  // again
  const [opened] = useState(dark);
  useEffect(() => {
    const root = frame.current?.contentDocument?.documentElement;
    if (root) paint(root, dark);
  }, [dark]);
  useEffect(() => () => unwatch.current?.(), []);
  useEffect(() => {
    if (!place.current) return undefined;
    const turn = whenNear({
      place: place.current,
      load: () => setNear(true),
      unload: () => {
        unwatch.current?.();
        setNear(false);
      },
      isUsed: () => document.activeElement === frame.current,
    });
    loaded.current = turn.loaded;
    return turn.gone;
  }, []);

  // a story that changes height above what is being read leaves that where it is. The browser
  // does this too, though not while a page just opened at a link is loading, so what is put
  // right is only what has moved. A story the reader is using (a menu opened in it) is what is
  // being read
  const grow = (tall: number) => {
    heights.set(key, tall);
    const element = place.current;
    if (element) {
      const before = element.getBoundingClientRect().bottom;
      element.style.height = `${String(tall)}px`;
      const moved = element.getBoundingClientRect().bottom - before;
      const above = before <= READ_FROM && document.activeElement !== frame.current;
      if (above && moved !== 0) window.scrollBy(0, moved);
    }
    setHeight(tall);
  };

  const address =
    storyPage &&
    `${storyPage}?${new URLSearchParams({ file, story: exportName, theme: opened ? 'dark' : 'light', ...(layout && { layout }) }).toString()}`;
  return (
    <figure id={id} className={cx('sc:m-0 sc:w-full sc:max-w-full sc:scroll-mt-16')}>
      <figcaption className={cx('sc:mb-1.5')}>
        <ItemCaption icon={KIND_ICONS.story} className={cx('sc:mb-1')}>
          {name}
        </ItemCaption>
        <CopyPath path={source} />
      </figcaption>
      {address ? (
        <div ref={place} style={{ height }} className={cx('sc:-m-1')}>
          {near && (
            <iframe
              ref={frame}
              src={address}
              title={name}
              onLoad={() => {
                loaded.current?.();
                const page = frame.current?.contentDocument;
                if (!page) return;
                paint(page.documentElement, isDark());
                unwatch.current?.();
                unwatch.current = watchFrame(page, grow);
              }}
              className={cx('sc:block sc:size-full sc:border-0 sc:bg-transparent')}
            />
          )}
        </div>
      ) : (
        <p className={cx('sc:m-0 sc:text-xs sc:text-neutral-500')}>
          An Astro component’s story is drawn by the site’s own dev server: open the stylebook from{' '}
          <code>astro dev</code>.
        </p>
      )}
    </figure>
  );
}
