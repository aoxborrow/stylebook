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
import { PANEL_STORAGE_KEY, rememberedLists, rememberLists, setPanelOpen } from './panel.ts';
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

const sectionKey = (section: NavSection) => `section ${section.href}`;

// a section is open on its own page and on the pages its items are
const onPage = (section: NavSection, path: string) =>
  section.href === path || section.items.some(item => pageOf(item.href) === path);

// what is open in the panel, with the open page's own lists opened: the section it is in, and
// the item that is that page, where it has others under it
function withPageOpen(
  opened: ReadonlyMap<string, boolean>,
  sections: NavSection[],
  path: string
): ReadonlyMap<string, boolean> {
  const next = new Map(opened);
  for (const section of sections) {
    if (onPage(section, path)) next.set(sectionKey(section), true);
    for (const item of section.items) {
      if (item.items !== undefined && item.href === path) next.set(item.href, true);
    }
  }
  return next;
}

// Command+B on a Mac and Ctrl+B elsewhere opens and closes the panel, as it does an editor's
// side bar. The server can't tell which, so the Mac's label comes in once the page is in a browser
const isApple = () => /mac|iphone|ipad/i.test(navigator.platform);
const never = () => () => {};
const useShortcut = () => {
  const apple = useSyncExternalStore(never, isApple, () => false);
  return apple
    ? { label: '⌘B', aria: 'Meta+B', alt: 'Option' }
    : { label: 'Ctrl+B', aria: 'Control+B', alt: 'Alt' };
};

// where a plain key belongs to what has the focus: a field takes it as text, and a menu or a
// list jumps to the item a letter starts
const TAKES_KEYS =
  'input, textarea, select, [contenteditable=true], [role=menu], [role=menubar], [role=listbox], [role=tree], [role=grid], [role=combobox]';

const ICON_BUTTON = cx(
  'sc:flex sc:size-7 sc:cursor-pointer sc:items-center sc:justify-center sc:rounded-md sc:border-0 sc:bg-transparent sc:p-0 sc:text-neutral-500 sc:hover:bg-neutral-100 sc:hover:text-black',
  'sc:dark:text-neutral-400 sc:dark:hover:bg-neutral-800 sc:dark:hover:text-white'
);

// the stylebook's frame: a rail down the left edge of the window that opens a panel docked on
// the left, with the content beside it narrowed by the panel's width (below md the panel covers
// the content, which is too narrow to share). The rail is one tall button, and Ctrl+B or
// Command+B does the same from the keyboard. The panel lists what it is given: each view, and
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
  const shortcut = useShortcut();
  const togglePanel = () => setOpen(document.documentElement.dataset.stylebookNav !== 'open');
  const setOpen = (next: boolean) => {
    localStorage.setItem(PANEL_STORAGE_KEY, String(next));
    setPanelOpen(next);
  };
  // the page's inline script has set this already on a full page load. It doesn't run when the
  // stylebook is reached from another page of the site, so it is set here too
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

  const inSection = (section: NavSection) => onPage(section, path);

  // what the panel lists opens and closes. An item with others under it (a category's
  // components) starts closed, and a section starts open, or closed if it says so. Going to
  // one's page opens it, by its name here or any other way, so the name is the one thing to
  // click. Its arrow closes it again, or opens it, without leaving the page. Only the ones
  // that have been opened or closed are kept
  // It starts from what was open the last time the panel was on the page (panel.ts), and that
  // is kept up as it changes
  const [opened, setOpened] = useState(() => withPageOpen(rememberedLists(), sections, path));
  useEffect(() => {
    rememberLists(opened);
  }, [opened]);
  // on a new page, or a new list of sections, as it renders and not after: an effect would
  // draw the panel once without the page's own list open
  const [shown, setShown] = useState({ sections, path });
  if (shown.sections !== sections || shown.path !== path) {
    setShown({ sections, path });
    setOpened(current => withPageOpen(current, sections, path));
  }
  const setOpenFor = (key: string, open: boolean) => {
    setOpened(current => (current.get(key) === open ? current : new Map(current).set(key, open)));
  };
  const setOpenForAll = (keys: string[], open: boolean) => {
    setOpened(current => {
      const next = new Map(current);
      for (const key of keys) next.set(key, open);
      return next;
    });
  };
  const sectionOpen = (section: NavSection) => opened.get(sectionKey(section)) ?? !section.closed;
  const expandable = (item: NavItem) => item.items !== undefined;
  const listed = (item: NavItem) => (opened.get(item.href) ? item.items : undefined);
  const lists = (section: NavSection) => section.items.filter(expandable).map(item => item.href);
  // an arrow opens or closes its own list. With Option (Alt) held it does all of them, as a
  // file list's arrow does: a section's arrow every list in the section with it, and an item's
  // arrow every list beside it. A section that closes always takes its lists with it, so it
  // opens again as short as it started
  const foldSection = (section: NavSection, all: boolean) => {
    const open = !sectionOpen(section);
    setOpenForAll([sectionKey(section), ...(all || !open ? lists(section) : [])], open);
  };
  const foldItem = (section: NavSection, item: NavItem, all: boolean) => {
    setOpenForAll(all ? lists(section) : [item.href], listed(item) === undefined);
  };
  const arrow = (open: boolean, label: string, fold: (all: boolean) => void) => (
    <button
      type="button"
      onClick={event => fold(event.altKey)}
      aria-expanded={open}
      aria-label={open ? `Close the list of ${label}` : `List what is in ${label}`}
      title={`${shortcut.alt}-click for all of them`}
      className={cx(
        // the whole square takes the click, and only the arrow answers the pointer: a
        // background here would make a second button of it beside the name
        'sc:flex sc:size-6 sc:shrink-0 sc:cursor-pointer sc:items-center sc:justify-center sc:border-0 sc:bg-transparent sc:p-0 sc:text-neutral-400 sc:hover:text-black',
        'sc:dark:text-neutral-500 sc:dark:hover:text-white sc:aria-expanded:[&>svg]:rotate-90'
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
  // the keys, from anywhere on the page:
  //   Ctrl+B, Command+B   opens and closes the panel
  //   /                   opens the panel and goes to its search box
  //   Ctrl+K, Command+K   the same, as a command palette is opened, and closes it again from
  //                       the box
  // A plain key is left alone where it is being typed, or where it steers a component
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      // a key pressed with nothing in focus is the window's, which is no element
      const target = event.target instanceof Element ? event.target : null;
      const plain = !event.metaKey && !event.ctrlKey && !event.altKey;
      const taken = target?.closest(TAKES_KEYS) != null;
      const command = (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey;
      const palette = command && event.key.toLowerCase() === 'k';
      const side = command && event.key.toLowerCase() === 'b';
      if (palette && document.activeElement === box.current) {
        event.preventDefault();
        box.current?.blur();
        setOpen(false);
      } else if (palette || (plain && event.key === '/' && !taken)) {
        event.preventDefault();
        setOpen(true);
        box.current?.focus();
      } else if (side && !target?.closest('[contenteditable=true]')) {
        event.preventDefault();
        // a component on the page may listen for the same keys (shadcn's Sidebar does): the
        // frame has them, so a story's side bar doesn't fold along with the panel
        event.stopPropagation();
        setOpen(document.documentElement.dataset.stylebookNav !== 'open');
      }
    };
    // on the way down, so the page's own listeners come after
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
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
        // its name opens its list too, also when its page is the one already open
        onClick={expandable(item) ? () => setOpenFor(item.href, true) : undefined}
        aria-current={current ? 'location' : undefined}
        className={cx(
          'sc:flex sc:items-baseline sc:justify-between sc:gap-2 sc:rounded-md sc:px-2 sc:py-1 sc:leading-tight sc:text-neutral-600 sc:no-underline sc:hover:bg-neutral-100',
          'sc:hover:text-black sc:aria-[current]:bg-neutral-100 sc:aria-[current]:text-black sc:dark:text-neutral-400 sc:dark:hover:bg-neutral-800',
          'sc:dark:hover:text-white sc:dark:aria-[current]:bg-neutral-800 sc:dark:aria-[current]:text-white',
          nested && 'sc:pl-5',
          // an open one is darker and nothing else: a change of weight or of space would move
          // the name the pointer is on
          listed(item) && 'sc:text-neutral-900 sc:dark:text-neutral-200'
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
      {/* the rail: the whole left edge of the window is the button that opens the panel */}
      <button
        type="button"
        onClick={togglePanel}
        aria-label={`Open the ${title} panel`}
        aria-keyshortcuts={shortcut.aria}
        title={`Open the panel (${shortcut.label})`}
        className={cx(
          'sc:fixed sc:inset-y-0 sc:left-0 sc:z-50 sc:flex sc:w-8 sc:cursor-pointer sc:flex-col sc:items-center sc:gap-3 sc:border-0 sc:border-r sc:border-solid sc:border-neutral-200 sc:bg-white sc:p-0 sc:pt-3 sc:pb-3',
          'sc:text-neutral-500 sc:hover:bg-neutral-100 sc:hover:text-black sc:in-data-[stylebook-nav=open]:hidden',
          'sc:dark:border-neutral-800 sc:dark:bg-neutral-950 sc:dark:text-neutral-400 sc:dark:hover:bg-neutral-900 sc:dark:hover:text-white',
          CHROME_FONT
        )}
      >
        <PanelLeftIcon className={cx('sc:size-4 sc:shrink-0')} />
        <span
          className={cx(
            'sc:text-[11px] sc:leading-none sc:font-semibold sc:tracking-wider sc:uppercase sc:[writing-mode:vertical-rl]'
          )}
        >
          {title}
        </span>
        <kbd
          className={cx(
            'sc:mt-auto sc:text-[10px] sc:leading-none sc:font-normal sc:[writing-mode:vertical-rl]',
            CHROME_FONT
          )}
        >
          {shortcut.label}
        </kbd>
      </button>
      {/* and with the panel open, its whole right edge is the button that closes it */}
      <button
        type="button"
        onClick={togglePanel}
        aria-label={`Close the ${title} panel`}
        aria-keyshortcuts={shortcut.aria}
        title={`Close the panel (${shortcut.label})`}
        className={cx(
          // just outside the panel, so it never lies over the scrollbar of the panel's list
          'sc:group sc:fixed sc:inset-y-0 sc:left-60 sc:z-50 sc:hidden sc:w-3 sc:cursor-pointer sc:border-0 sc:bg-transparent sc:p-0',
          'sc:in-data-[stylebook-nav=open]:block'
        )}
      >
        <span
          className={cx(
            'sc:block sc:h-full sc:w-0.5 sc:bg-transparent sc:group-hover:bg-neutral-400 sc:dark:group-hover:bg-neutral-500'
          )}
        />
      </button>
      {/* under md the panel lies over the page, so a tap on the page beside it closes it */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cx(
          'sc:fixed sc:inset-0 sc:z-40 sc:hidden sc:bg-black/30 sc:in-data-[stylebook-nav=open]:block sc:md:in-data-[stylebook-nav=open]:hidden'
        )}
      />
      <nav
        aria-label={title}
        className={cx(
          'sc:fixed sc:inset-y-0 sc:left-0 sc:z-50 sc:hidden sc:w-60 sc:flex-col sc:border-0 sc:border-r sc:border-solid sc:border-neutral-200 sc:bg-white sc:text-[13px] sc:leading-normal sc:font-normal sc:tracking-normal sc:shadow-xl',
          'sc:in-data-[stylebook-nav=open]:flex sc:md:shadow-none sc:dark:border-neutral-800 sc:dark:bg-neutral-950',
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
            title={`Close the panel (${shortcut.label})`}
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
          // the sections sit close, and an open one's list keeps the next heading off its last
          // row. There is room under the last list, so what is opened down there stays clear of
          // the window's corner, where a site's own tools sit (Next.js's badge), and isn't
          // pressed at the window's edge
          className={cx('sc:min-h-0 sc:flex-1 sc:space-y-1.5 sc:overflow-y-auto sc:p-2 sc:pb-28')}
        >
          {query.trim() !== '' && <SearchResultList found={found} query={query} active={active} />}
          {query.trim() === '' &&
            sections.map(section => (
              <div key={section.href}>
                <div className={cx('sc:flex sc:items-center')}>
                  {arrow(sectionOpen(section), section.label, all => foldSection(section, all))}
                  <Link
                    to={section.href}
                    onClick={() => setOpenFor(sectionKey(section), true)}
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
                  <ul className={cx('sc:m-0 sc:mt-0.5 sc:list-none sc:space-y-px sc:p-0 sc:pb-3')}>
                    {section.items.map(item => (
                      <li key={item.href}>
                        {expandable(item) ? (
                          <div className={cx('sc:flex sc:items-center')}>
                            {arrow(listed(item) !== undefined, item.label, all =>
                              foldItem(section, item, all)
                            )}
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
          // clear of the rail, or of the panel where it sits beside the page
          'sc:pt-8 sc:pr-4 sc:pb-24 sc:pl-12 sc:sm:pr-8 sc:sm:pl-16',
          'sc:md:in-data-[stylebook-nav=open]:pl-68'
        )}
      >
        {/* a container, so the pages lay themselves out by the width left beside the panel */}
        <div className={cx('sc:@container')}>{children}</div>
      </div>
    </div>
  );
}
