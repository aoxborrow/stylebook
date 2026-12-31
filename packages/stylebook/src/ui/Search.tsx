import type { KeyboardEvent, Ref } from 'react';
import { cx } from './cx.ts';
import { SearchIcon, XIcon } from './icons.tsx';
import { KIND_ICONS } from './kinds.ts';
import type { SearchEntry } from './nav.ts';
import { Link } from './router.tsx';

// components come before their stories, as in Storybook's search
const RANK: Record<SearchEntry['kind'], number> = {
  component: 0,
  pattern: 1,
  page: 1,
  color: 2,
  token: 2,
  type: 3,
  icon: 4,
  variants: 5,
  story: 6,
};

// the most results the panel lists: past it, a line says how many more there are
const LIMIT = 60;

export interface SearchResults {
  results: SearchEntry[];
  // how many matched, of which results are the first
  total: number;
}

// the entries whose name has the query in it, then the ones whose path does (a category, a
// component), then the ones whose description does, each group by kind and then by how early
// the match is
export function search(entries: SearchEntry[], query: string): SearchResults {
  const needle = query.trim().toLowerCase();
  if (!needle) return { results: [], total: 0 };
  const matches = entries
    .flatMap(entry => {
      const at = [entry.label, entry.path, entry.text ?? ''].map(text =>
        text.toLowerCase().indexOf(needle)
      );
      const tier = at.findIndex(index => index !== -1);
      return tier === -1 ? [] : [{ entry, tier, at: at[tier] }];
    })
    .sort(
      (a, b) =>
        Number(a.tier > 0) - Number(b.tier > 0) ||
        Number(a.tier > 1) - Number(b.tier > 1) ||
        RANK[a.entry.kind] - RANK[b.entry.kind] ||
        a.at - b.at ||
        a.entry.label.localeCompare(b.entry.label)
    );
  return { results: matches.slice(0, LIMIT).map(match => match.entry), total: matches.length };
}

// what a result shows under its name: where it is, or the part of its description that
// matched where neither its name nor its place did
function under(entry: SearchEntry, query: string): string {
  const needle = query.trim().toLowerCase();
  const has = (text: string) => text.toLowerCase().includes(needle);
  if (!entry.text || has(entry.label) || has(entry.path) || !has(entry.text)) return entry.path;
  const from = Math.max(0, entry.text.toLowerCase().indexOf(needle) - 16);
  return `${from > 0 ? '…' : ''}${entry.text.slice(from)}`;
}

// the text with the part that matched set apart
function Marked({ text, query }: { text: string; query: string }) {
  const needle = query.trim();
  const at = text.toLowerCase().indexOf(needle.toLowerCase());
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className={cx('sc:bg-transparent sc:font-semibold sc:text-black sc:dark:text-white')}>
        {text.slice(at, at + needle.length)}
      </mark>
      {text.slice(at + needle.length)}
    </>
  );
}

export function SearchInput({
  ref,
  value,
  onChange,
  onKeyDown,
}: {
  ref: Ref<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
  return (
    <div
      className={cx(
        'sc:relative sc:border-0 sc:border-b sc:border-solid sc:border-neutral-200 sc:p-2 sc:dark:border-neutral-800'
      )}
    >
      <SearchIcon
        className={cx(
          'sc:pointer-events-none sc:absolute sc:top-1/2 sc:left-4.5 sc:size-3.5 sc:-translate-y-1/2 sc:text-neutral-400'
        )}
      />
      <input
        ref={ref}
        type="text"
        value={value}
        onChange={event => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Find a component or story"
        aria-label="Find a component, story, pattern, icon or color"
        autoComplete="off"
        spellCheck={false}
        className={cx(
          'sc:box-border sc:h-8 sc:w-full sc:rounded-md sc:border sc:border-solid sc:border-neutral-200 sc:bg-white sc:px-8 sc:text-[13px] sc:text-black sc:outline-none',
          'sc:placeholder:text-neutral-400 sc:focus:border-neutral-400 sc:dark:border-neutral-800 sc:dark:bg-neutral-900 sc:dark:text-white',
          'sc:dark:focus:border-neutral-600'
        )}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear the search"
          className={cx(
            'sc:absolute sc:top-1/2 sc:right-3 sc:flex sc:size-6 sc:-translate-y-1/2 sc:cursor-pointer sc:items-center sc:justify-center sc:rounded-md sc:border-0 sc:bg-transparent sc:p-0',
            'sc:text-neutral-400 sc:hover:text-black sc:dark:hover:text-white'
          )}
        >
          <XIcon className={cx('sc:size-3.5')} />
        </button>
      ) : (
        <kbd
          className={cx(
            'sc:pointer-events-none sc:absolute sc:top-1/2 sc:right-4 sc:-translate-y-1/2 sc:rounded-sm sc:border sc:border-solid sc:border-neutral-200 sc:px-1 sc:text-[10px]/4',
            'sc:text-neutral-400 sc:dark:border-neutral-700'
          )}
        >
          /
        </kbd>
      )}
    </div>
  );
}

// what the search found, in place of the panel's lists while there is a query: each result's
// name with the match set apart, and under it where it is, or what its description says
export function SearchResultList({
  found,
  query,
  active,
}: {
  found: SearchResults;
  query: string;
  // the result the arrow keys are on, which Enter opens
  active: number;
}) {
  if (found.total === 0) {
    return (
      <p className={cx('sc:m-0 sc:px-2 sc:py-1 sc:text-neutral-500')}>
        Nothing matches “{query.trim()}”.
      </p>
    );
  }
  return (
    <>
      <ul className={cx('sc:m-0 sc:list-none sc:space-y-px sc:p-0')}>
        {found.results.map((entry, index) => {
          const Icon = KIND_ICONS[entry.kind];
          return (
            <li key={entry.href}>
              <Link
                to={entry.href}
                ref={index === active ? node => node?.scrollIntoView({ block: 'nearest' }) : null}
                aria-current={index === active ? 'true' : undefined}
                className={cx(
                  'sc:flex sc:gap-2 sc:rounded-md sc:px-2 sc:py-1 sc:leading-tight sc:text-neutral-600 sc:no-underline sc:hover:bg-neutral-100 sc:hover:text-black',
                  'sc:aria-[current]:bg-neutral-100 sc:dark:text-neutral-400 sc:dark:hover:bg-neutral-800 sc:dark:hover:text-white',
                  'sc:dark:aria-[current]:bg-neutral-800'
                )}
              >
                <Icon className={cx('sc:mt-0.5 sc:size-3.5 sc:shrink-0 sc:text-neutral-400')} />
                <span className={cx('sc:min-w-0')}>
                  <span className={cx('sc:block sc:truncate')}>
                    <Marked text={entry.label} query={query} />
                  </span>
                  <span
                    className={cx(
                      'sc:block sc:truncate sc:text-[11px] sc:text-neutral-400 sc:dark:text-neutral-500'
                    )}
                  >
                    <Marked text={under(entry, query)} query={query} />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {found.total > found.results.length && (
        <p
          className={cx(
            'sc:m-0 sc:px-2 sc:pt-2 sc:text-[11px] sc:text-neutral-400 sc:dark:text-neutral-500'
          )}
        >
          {found.total - found.results.length} more: keep typing to narrow it down
        </p>
      )}
    </>
  );
}
