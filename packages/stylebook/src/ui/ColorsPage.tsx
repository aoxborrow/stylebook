import type { ColorPage, Palette, Token } from '../manifest.ts';
import { CHROME_FONT, CHROME_MONO, NameCaption, PageTitle } from './Caption.tsx';
import { useScrollToHash } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';
import { KIND_ICONS } from './kinds.ts';

const SWATCH = cx('sc:rounded-md sc:inset-ring sc:inset-ring-black/5 sc:dark:inset-ring-white/10');
const CODE = cx(
  'sc:text-[10px] sc:leading-tight sc:text-neutral-400 sc:dark:text-neutral-500',
  CHROME_MONO
);

// a palette: one row of its shades however narrow, so it reads as a scale. What is under a shade
// (its hex code, or what a token is set to) shows once there is room, and a swatch's title has
// its color either way
function PaletteRow({ palette }: { palette: Palette }) {
  return (
    <div
      id={palette.id}
      className={cx(
        'sc:scroll-mt-16 sc:border-0 sc:border-t sc:border-solid sc:border-neutral-200 sc:py-4 sc:dark:border-neutral-800'
      )}
    >
      <NameCaption icon={KIND_ICONS.color}>{palette.name}</NameCaption>
      <CopyPath path={palette.source} className={cx('sc:mt-1 sc:mb-2')} />
      <ul
        className={cx(
          'sc:m-0 sc:grid sc:list-none sc:auto-cols-fr sc:grid-flow-col sc:gap-1 sc:p-0'
        )}
      >
        {palette.shades.map(shade => (
          <li key={shade.shade} title={shade.value} className={cx('sc:min-w-0')}>
            <div className={cx('sc:h-10', SWATCH)} style={{ backgroundColor: shade.value }} />
            <div
              className={cx(
                'sc:mt-1 sc:text-[11px] sc:leading-tight sc:text-neutral-700 sc:tabular-nums sc:dark:text-neutral-300',
                CHROME_FONT
              )}
            >
              {shade.shade}
            </div>
            <div className={cx('sc:hidden sc:truncate sc:@4xl:block', CODE)}>{shade.hex}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// a token: its color in the theme that is on, over a checker that shows through a clear one,
// and what the theme sets it to, light and dark
function TokenCard({ token }: { token: Token }) {
  return (
    <li id={token.id} className={cx('sc:min-w-0 sc:scroll-mt-16')}>
      <div
        className={cx('sc:rounded-md sc:bg-size-[12px_12px]')}
        style={{
          backgroundImage:
            'repeating-conic-gradient(rgb(128 128 128 / 0.2) 0 25%, transparent 0 50%)',
        }}
      >
        <div className={cx('sc:h-12', SWATCH)} style={{ backgroundColor: token.paint }} />
      </div>
      <div
        className={cx(
          'sc:mt-1.5 sc:truncate sc:text-[12px] sc:leading-4 sc:font-medium sc:text-neutral-900 sc:dark:text-neutral-100',
          CHROME_FONT
        )}
      >
        {token.name}
      </div>
      <div className={cx('sc:truncate', CODE)} title={token.light}>
        {token.light}
      </div>
      {token.dark && (
        <div className={cx('sc:truncate', CODE)} title={token.dark}>
          dark: {token.dark}
        </div>
      )}
      <CopyPath path={token.source} className={cx('sc:mt-0.5')} />
    </li>
  );
}

// one page of the stylebook's colors: Tailwind's palettes or the project's own, painted with the
// colors as they are written, so they look the same in both themes; or the theme's tokens,
// painted from the tokens themselves, so they follow the theme
export function ColorsPage({ page }: { page: ColorPage }) {
  useScrollToHash(true);
  return (
    <>
      <PageTitle className={cx('sc:mb-6')}>{page.label}</PageTitle>
      {page.tokens.length > 0 && (
        <ul
          className={cx(
            'sc:m-0 sc:mb-10 sc:grid sc:list-none sc:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] sc:gap-x-4 sc:gap-y-6 sc:p-0'
          )}
        >
          {page.tokens.map(token => (
            <TokenCard key={token.id} token={token} />
          ))}
        </ul>
      )}
      {page.palettes.map(palette => (
        <PaletteRow key={palette.id} palette={palette} />
      ))}
    </>
  );
}
