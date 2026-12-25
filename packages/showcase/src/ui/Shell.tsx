import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { CHROME_FONT } from './Caption.tsx';
import { cx } from './cx.ts';
import {
  ChevronRightIcon,
  MoonIcon,
  PanelLeftCloseIcon,
  PanelLeftIcon,
  SunIcon,
} from './icons.tsx';
import type { NavItem, NavSection, SearchEntry } from './nav.ts';
import { PANEL_STORAGE_KEY, setPanelOpen } from './panel.ts';
import { Link, useRouter } from './router.tsx';
import { search, SearchInput, SearchResultList } from './Search.tsx';

// at most one reading a frame while the page scrolls
function subscribeScroll(onChange: () => void) {
  let frame = 0;
  const onScroll = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      onChange();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('hashchange', onScroll);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('hashchange', onScroll);
  };
}

// how far down the window a caption counts as reached
const READING_LINE = 96;

// the anchor being read: of those that have reached the top of the window, the lowest one
function currentAnchor(ids: string[]): string | null {
  let current: string | null = null;
  let currentTop = -Infinity;
  for (const id of ids) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top === undefined || top > READING_LINE || top < currentTop) continue;
    current = id;
    currentTop = top;
  }
  return current;
}

const anchorOf = (href: string) => href.split('#')[1] ?? '';
const pageOf = (href: string) => href.split('#')[0];

const ICON_BUTTON = cx(
  'sc:flex sc:size-7 sc:cursor-pointer sc:items-center sc:justify-center sc:rounded-md sc:border-0 sc:bg-transparent sc:p-0 sc:text-neutral-500 sc:hover:bg-neutral-100 sc:hover:text-black',
  'sc:dark:text-neutral-400 sc:dark:hover:bg-neutral-800 sc:dark:hover:text-white'
);

// the showcase's frame: a button floating at the top left that opens a panel docked on the
// left, with the content beside it narrowed by the panel's width (below md the panel covers
// the content, which is too narrow to share). The panel lists what it is given: each view, and
// under it the places on that view to jump to, the one being read marked as the page scrolls.
// Open or closed is remembered (panel.ts). Everything here is white, black and neutral grays
// in a system font, with none of the site's tokens, so the frame looks the same on any site
// and never passes for part of what it shows
export function Shell({
  title,
  sections,
  search: entries,
  onToggleTheme,
  children,
}: {
  title: string;
  sections: NavSection[];
  // what the panel's search box looks through
  search: SearchEntry[];
  onToggleTheme: () => void;
  children: ReactNode;
}) {
  const { path, base, navigate } = useRouter();
  const setOpen = (next: boolean) => {
    localStorage.setItem(PANEL_STORAGE_KEY, String(next));
    setPanelOpen(next);
  };
  // the page's inline script has set this already on a full page load. It doesn't run when the
  // showcase is reached from another page of the site, so it is set here too
  useEffect(() => {
    setPanelOpen(localStorage.getItem(PANEL_STORAGE_KEY) === 'true');
    return () => setPanelOpen(false);
  }, []);

  // a page opened by its address may be far down the panel's list: bring its row into view
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.querySelector('[aria-current=location]')?.scrollIntoView({ block: 'nearest' });
  }, [path]);

  // the places on the open page, whichever section or item of the panel is that page
  const anchors = useMemo(
    () =>
      sections
        .flatMap(section => section.items.flatMap(item => [item, ...(item.items ?? [])]))
        .filter(item => pageOf(item.href) === path)
        .map(item => anchorOf(item.href))
        .filter(Boolean),
    [sections, path]
  );
  const reading = useSyncExternalStore(
    subscribeScroll,
    () => currentAnchor(anchors),
    () => null
  );

  // a section is open on its own page and on the pages its items are
  const inSection = (section: NavSection) =>
    section.href === path || section.items.some(item => pageOf(item.href) === path);

  // what the panel lists opens and closes by an arrow. An item with others under it (a
  // category's components) starts closed. A section starts open, or closed if it says so. Only
  // the ones the arrows have changed are kept
  const [toggled, setToggled] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = (key: string) => {
    setToggled(current => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  };
  const sectionKey = (section: NavSection) => `section ${section.href}`;
  const sectionOpen = (section: NavSection) => !section.closed !== toggled.has(sectionKey(section));
  const expandable = (item: NavItem) => item.items !== undefined;
  const listed = (item: NavItem) => (toggled.has(item.href) ? item.items : undefined);
  const arrow = (key: string, open: boolean, label: string) => (
    <button
      type="button"
      onClick={() => toggle(key)}
      aria-expanded={open}
      aria-label={`List what is in ${label}`}
      className={cx(
        'sc:flex sc:size-6 sc:shrink-0 sc:cursor-pointer sc:items-center sc:justify-center sc:rounded-md sc:border-0 sc:bg-transparent sc:p-0 sc:text-neutral-400 sc:hover:bg-neutral-100 sc:hover:text-black',
        'sc:dark:text-neutral-500 sc:dark:hover:bg-neutral-800 sc:dark:hover:text-white sc:aria-expanded:[&>svg]:rotate-90'
      )}
    >
      <ChevronRightIcon className={cx('sc:size-3.5')} />
    </button>
  );

  // the search box: while it has a query the panel lists what it found in place of its
  // sections. The arrow keys move through the results, Enter opens one and Escape clears the box
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const found = useMemo(() => search(entries, query), [entries, query]);
  const box = useRef<HTMLInputElement>(null);
  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const last = found.results.length - 1;
    if (event.key === 'ArrowDown') setActive(Math.min(active + 1, last));
    else if (event.key === 'ArrowUp') setActive(Math.max(active - 1, 0));
    else if (event.key === 'Enter' && found.results[active])
      navigate(`${base}${found.results[active].href}`);
    else if (event.key === 'Escape') setQuery('');
    else return;
    event.preventDefault();
  };
  // a slash, typed anywhere but in a field, opens the panel and goes to the box
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (target?.closest('input, textarea, select, [contenteditable=true]')) return;
      event.preventDefault();
      localStorage.setItem(PANEL_STORAGE_KEY, 'true');
      setPanelOpen(true);
      box.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const row = (item: NavItem, nested = false) => {
    // a place on this page is current while it is being read, and a page of its own while it is
    // open. A closed item stands in for what is under it
    const anchor = anchorOf(item.href);
    const current =
      pageOf(item.href) === path &&
      (anchor === '' ||
        anchor === reading ||
        (!listed(item) && (item.items ?? []).some(child => anchorOf(child.href) === reading)));
    return (
      <Link
        to={item.href}
        aria-current={current ? 'location' : undefined}
        className={cx(
          'sc:flex sc:items-baseline sc:justify-between sc:gap-2 sc:rounded-md sc:px-2 sc:py-1 sc:leading-tight sc:text-neutral-600 sc:no-underline sc:hover:bg-neutral-100',
          'sc:hover:text-black sc:aria-[current]:bg-neutral-100 sc:aria-[current]:text-black sc:dark:text-neutral-400 sc:dark:hover:bg-neutral-800',
          'sc:dark:hover:text-white sc:dark:aria-[current]:bg-neutral-800 sc:dark:aria-[current]:text-white',
          nested && 'sc:pl-5',
          listed(item) && 'sc:font-medium sc:text-neutral-900 sc:dark:text-neutral-200'
        )}
      >
        {item.label}
        {item.count !== undefined && (
          <span
            className={cx(
              'sc:text-[11px] sc:text-neutral-400 sc:tabular-nums sc:dark:text-neutral-500'
            )}
          >
            {item.count}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className={cx('sc:min-h-screen')}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open the ${title} panel`}
        className={cx(
          'sc:fixed sc:top-4 sc:left-4 sc:z-50 sc:flex sc:cursor-pointer sc:items-center sc:gap-2 sc:rounded-full sc:border-0 sc:bg-black sc:py-2 sc:pr-4 sc:pl-3 sc:text-[13px] sc:leading-5 sc:font-semibold sc:text-white',
          'sc:shadow-lg sc:hover:bg-neutral-800 sc:in-data-[showcase-nav=open]:hidden sc:dark:bg-white sc:dark:text-black sc:dark:hover:bg-neutral-200',
          CHROME_FONT
        )}
      >
        <PanelLeftIcon className={cx('sc:size-4')} />
        {title}
      </button>
      {/* under md the panel lies over the page, so a tap on the page beside it closes it */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cx(
          'sc:fixed sc:inset-0 sc:z-40 sc:hidden sc:bg-black/30 sc:in-data-[showcase-nav=open]:block sc:md:in-data-[showcase-nav=open]:hidden'
        )}
      />
      <nav
        aria-label={title}
        className={cx(
          'sc:fixed sc:inset-y-0 sc:left-0 sc:z-50 sc:hidden sc:w-60 sc:flex-col sc:border-0 sc:border-r sc:border-solid sc:border-neutral-200 sc:bg-white sc:text-[13px] sc:leading-normal sc:font-normal sc:tracking-normal sc:shadow-xl',
          'sc:in-data-[showcase-nav=open]:flex sc:md:shadow-none sc:dark:border-neutral-800 sc:dark:bg-neutral-950',
          CHROME_FONT
        )}
      >
        <div
          className={cx(
            'sc:flex sc:items-center sc:gap-1 sc:border-0 sc:border-b sc:border-solid sc:border-neutral-200 sc:py-2 sc:pr-2 sc:pl-4 sc:dark:border-neutral-800'
          )}
        >
          <span className={cx('sc:mr-auto sc:font-semibold sc:text-black sc:dark:text-white')}>
            {title}
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Switch between the light and dark theme"
            className={ICON_BUTTON}
          >
            <MoonIcon className={cx('sc:size-4 sc:dark:hidden')} />
            <SunIcon className={cx('sc:hidden sc:size-4 sc:dark:block')} />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={`Close the ${title} panel`}
            className={ICON_BUTTON}
          >
            <PanelLeftCloseIcon className={cx('sc:size-4')} />
          </button>
        </div>
        <SearchInput
          ref={box}
          value={query}
          onChange={value => {
            setQuery(value);
            setActive(0);
          }}
          onKeyDown={onSearchKey}
        />
        <div
          ref={list}
          className={cx('sc:min-h-0 sc:flex-1 sc:space-y-5 sc:overflow-y-auto sc:p-2 sc:pb-8')}
        >
          {query.trim() !== '' && <SearchResultList found={found} query={query} active={active} />}
          {query.trim() === '' &&
            sections.map(section => (
              <div key={section.href}>
                <div className={cx('sc:flex sc:items-center')}>
                  {arrow(sectionKey(section), sectionOpen(section), section.label)}
                  <Link
                    to={section.href}
                    aria-current={inSection(section) ? 'page' : undefined}
                    className={cx(
                      'sc:flex sc:min-w-0 sc:flex-1 sc:items-baseline sc:justify-between sc:gap-2 sc:rounded-md sc:px-2 sc:py-1 sc:text-[11px] sc:font-semibold sc:tracking-wider',
                      'sc:text-neutral-400 sc:uppercase sc:no-underline sc:hover:bg-neutral-100 sc:hover:text-black sc:aria-[current=page]:text-black',
                      'sc:dark:text-neutral-500 sc:dark:hover:bg-neutral-800 sc:dark:hover:text-white sc:dark:aria-[current=page]:text-white'
                    )}
                  >
                    {section.label}
                    {section.note && (
                      <span
                        className={cx(
                          'sc:font-normal sc:tracking-normal sc:normal-case sc:tabular-nums'
                        )}
                      >
                        {section.note}
                      </span>
                    )}
                  </Link>
                </div>
                {sectionOpen(section) && (
                  <ul className={cx('sc:m-0 sc:mt-0.5 sc:list-none sc:space-y-px sc:p-0')}>
                    {section.items.map(item => (
                      <li key={item.href} className={cx(listed(item) && 'sc:pt-2 sc:first:pt-0')}>
                        {expandable(item) ? (
                          <div className={cx('sc:flex sc:items-center')}>
                            {arrow(item.href, listed(item) !== undefined, item.label)}
                            <div className={cx('sc:min-w-0 sc:flex-1')}>{row(item)}</div>
                          </div>
                        ) : (
                          // in line with the rows that have an arrow
                          <div className={cx('sc:pl-6')}>{row(item)}</div>
                        )}
                        {listed(item) && (
                          <ul className={cx('sc:m-0 sc:list-none sc:space-y-px sc:p-0')}>
                            {listed(item)?.map(child => (
                              <li key={child.href} className={cx('sc:pl-4')}>
                                {row(child, true)}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
        </div>
      </nav>
      <div
        className={cx(
          'sc:px-4 sc:pt-18 sc:pb-24 sc:in-data-[showcase-nav=open]:pt-16 sc:sm:px-8 sc:md:in-data-[showcase-nav=open]:pt-8',
          'sc:md:in-data-[showcase-nav=open]:pl-68'
        )}
      >
        {/* a container, so the pages lay themselves out by the width left beside the panel */}
        <div className={cx('sc:@container')}>{children}</div>
      </div>
    </div>
  );
}
