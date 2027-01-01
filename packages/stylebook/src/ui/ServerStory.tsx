import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ItemCaption } from './Caption.tsx';
import { useStylebook } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';
import { KIND_ICONS } from './kinds.ts';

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

// a story only the site's server can draw (an Astro component's): the server's page for it,
// in a frame as tall as what it draws. The frame is of the same site, so the stylebook reads
// its height and sets its theme itself
export function ServerStory({
  id,
  name,
  file,
  exportName,
  source,
}: {
  id: string;
  name: string;
  // the stories file and the story's export, which the server's page is asked for
  file: string;
  exportName: string;
  // where the story is written: its stories file and line
  source: string;
}) {
  const { storyPage } = useStylebook();
  const frame = useRef<HTMLIFrameElement>(null);
  const watching = useRef<ResizeObserver | null>(null);
  const [height, setHeight] = useState(0);
  const dark = useSyncExternalStore(watchTheme, isDark, () => true);
  // the theme the frame's page opens in: later changes are made in the page, not by loading it
  // again
  const [opened] = useState(dark);
  useEffect(() => {
    const root = frame.current?.contentDocument?.documentElement;
    if (root) paint(root, dark);
  }, [dark]);
  useEffect(() => () => watching.current?.disconnect(), []);

  const address =
    storyPage &&
    `${storyPage}?${new URLSearchParams({ file, story: exportName, theme: opened ? 'dark' : 'light' }).toString()}`;
  return (
    <figure id={id} className={cx('sc:m-0 sc:w-full sc:max-w-full sc:scroll-mt-16')}>
      <figcaption className={cx('sc:mb-1.5')}>
        <ItemCaption icon={KIND_ICONS.story} className={cx('sc:mb-1')}>
          {name}
        </ItemCaption>
        <CopyPath path={source} />
      </figcaption>
      {address ? (
        <iframe
          ref={frame}
          src={address}
          title={name}
          onLoad={() => {
            const page = frame.current?.contentDocument;
            if (!page) return;
            paint(page.documentElement, isDark());
            // the body's own height, which follows what is in it: the page's is never less than
            // the frame's, so it would not shrink again
            const measure = () => setHeight(Math.ceil(page.body.getBoundingClientRect().height));
            watching.current?.disconnect();
            watching.current = new ResizeObserver(measure);
            watching.current.observe(page.body);
            measure();
          }}
          style={{ height }}
          className={cx('sc:block sc:w-full sc:border-0 sc:bg-transparent')}
        />
      ) : (
        <p className={cx('sc:m-0 sc:text-xs sc:text-neutral-500')}>
          An Astro component’s story is drawn by the site’s own dev server: open the stylebook from{' '}
          <code>astro dev</code>.
        </p>
      )}
    </figure>
  );
}
