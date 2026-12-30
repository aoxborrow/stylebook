import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { ThemeScale, ThemeToken } from '../manifest.ts';
import { CHROME_FONT, CHROME_MONO, GroupCaption, PageTitle } from './Caption.tsx';
import { useScrollToHash, useStylebook } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';

// the theme's scales other than color, on one page: its radii, its shadows and its spacing. Each
// has a small example and its steps.
//
// An example is a made-up piece of interface (a card with a field and a button, a menu over a
// card, a form) drawn from plain boxes in the stylebook's own grays, and not from the project's
// components: it takes only the scale it is about from the project, by the Tailwind classes
// that use it (rounded-xl, shadow-md) or by the theme's variable. So it shows what the theme's
// radius does to a card whatever the project's card is, and works in a project with no
// components yet. The classes are the ones shadcn's stock components use for each part.
//
// A step is drawn the same way, and under it is what the page works it out to and what the
// theme file says

const NAME = cx(
  'sc:truncate sc:text-[12px] sc:leading-4 sc:font-medium sc:text-neutral-900 sc:dark:text-neutral-100',
  CHROME_FONT
);
const CODE = cx(
  'sc:text-[10px] sc:leading-tight sc:text-neutral-600 sc:dark:text-neutral-400',
  CHROME_MONO
);
const MEASURED = cx(
  'sc:text-[11px] sc:leading-tight sc:text-neutral-900 sc:tabular-nums sc:dark:text-neutral-100',
  CHROME_MONO
);

// the boxes the examples are made of: a surface, a field, a filled and an outlined button, and
// the text in them
const SURFACE = cx(
  'sc:box-border sc:border sc:border-solid sc:border-neutral-400 sc:bg-white sc:dark:border-neutral-500 sc:dark:bg-neutral-900'
);
const FIELD = cx(
  'sc:box-border sc:flex sc:h-8 sc:items-center sc:border sc:border-solid sc:border-neutral-500 sc:bg-transparent sc:px-2.5 sc:text-neutral-500 sc:dark:border-neutral-400 sc:dark:text-neutral-400'
);
const BUTTON = cx(
  'sc:box-border sc:flex sc:h-8 sc:items-center sc:border sc:border-solid sc:border-transparent sc:bg-neutral-900 sc:px-3 sc:font-medium sc:text-white sc:dark:bg-neutral-100 sc:dark:text-neutral-900'
);
const OUTLINE = cx(
  'sc:box-border sc:flex sc:h-8 sc:items-center sc:border sc:border-solid sc:border-neutral-500 sc:px-3 sc:font-medium sc:text-neutral-900 sc:dark:border-neutral-400 sc:dark:text-neutral-100'
);
const TEXT = cx('sc:text-[12px] sc:leading-4 sc:tracking-normal', CHROME_FONT);
const TITLE = cx(
  'sc:text-[13px] sc:leading-5 sc:font-semibold sc:text-neutral-900 sc:dark:text-neutral-100'
);
const MUTED = cx('sc:text-neutral-600 sc:dark:text-neutral-400');

// the frame's classes with one of the project's: the class the example is there to show
const withClass = (chrome: string, className: string) => `${chrome} ${className}`;

// an example, and under it which class each of its parts is drawn with
function Example({ parts, children }: { parts: [string, string][]; children: ReactNode }) {
  return (
    <figure className={cx('sc:m-0 sc:w-full sc:max-w-72', TEXT)}>
      {children}
      <figcaption
        className={cx('sc:mt-3 sc:grid sc:grid-cols-[auto_1fr] sc:gap-x-3 sc:gap-y-0.5', CODE)}
      >
        {parts.map(([part, className]) => (
          <div key={part} className={cx('sc:contents')}>
            <span>{part}</span>
            <span className={cx('sc:text-neutral-900 sc:dark:text-neutral-100')}>{className}</span>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}

// the top of a card, with a badge, a field and two buttons: the corners a theme's radius rounds
function RadiusExample() {
  return (
    <Example
      parts={[
        ['card', 'rounded-xl'],
        ['badge', 'rounded-4xl'],
        ['field, button', 'rounded-md'],
      ]}
    >
      {/* the card runs past the bottom of its window, and fades out there */}
      <div
        className={cx('sc:h-40 sc:overflow-hidden')}
        style={{ maskImage: 'linear-gradient(to bottom, black 72%, transparent)' }}
      >
        <div className={withClass(cx(SURFACE, 'sc:h-56 sc:p-4'), 'rounded-xl')}>
          <div className={cx('sc:flex sc:items-center sc:justify-between sc:gap-2')}>
            <span className={TITLE}>New project</span>
            <span
              className={withClass(
                cx(
                  'sc:bg-neutral-300 sc:px-2 sc:py-0.5 sc:text-[11px] sc:font-medium sc:text-neutral-900 sc:dark:bg-neutral-600 sc:dark:text-neutral-100'
                ),
                'rounded-4xl'
              )}
            >
              Draft
            </span>
          </div>
          <div className={withClass(cx(FIELD, 'sc:mt-3'), 'rounded-md')}>Name</div>
          <div className={cx('sc:mt-3 sc:flex sc:gap-2')}>
            <span className={withClass(BUTTON, 'rounded-md')}>Create</span>
            <span className={withClass(OUTLINE, 'rounded-md')}>Cancel</span>
          </div>
        </div>
      </div>
    </Example>
  );
}

// a card, a menu open over it and a dialog over both: the three heights a theme's shadows lift
// things to
function ShadowsExample() {
  const line = cx('sc:h-2 sc:rounded-full sc:bg-neutral-400 sc:dark:bg-neutral-500');
  return (
    <Example
      parts={[
        ['card, field', 'shadow-xs'],
        ['menu', 'shadow-md'],
        ['dialog', 'shadow-lg'],
      ]}
    >
      <div className={cx('sc:relative sc:h-44')}>
        <div
          className={withClass(
            cx(SURFACE, 'sc:absolute sc:top-2 sc:left-2 sc:w-40 sc:rounded-xl sc:p-3'),
            'shadow-xs'
          )}
        >
          <div className={TITLE}>Card</div>
          <div className={cx(line, 'sc:mt-2 sc:w-28')} />
          <div className={cx(line, 'sc:mt-1.5 sc:w-20')} />
          <div className={withClass(cx(FIELD, 'sc:mt-3 sc:rounded-md'), 'shadow-xs')}>Field</div>
        </div>
        <div
          className={withClass(
            cx(SURFACE, 'sc:absolute sc:top-24 sc:left-20 sc:w-32 sc:rounded-md sc:p-1'),
            'shadow-md'
          )}
        >
          {['Menu', 'Rename', 'Delete'].map((item, index) => (
            <div
              key={item}
              className={cx(
                'sc:rounded-sm sc:px-2 sc:py-1 sc:text-neutral-900 sc:dark:text-neutral-100',
                index === 0 && 'sc:bg-neutral-200 sc:dark:bg-neutral-700'
              )}
            >
              {item}
            </div>
          ))}
        </div>
        <div
          className={withClass(
            cx(SURFACE, 'sc:absolute sc:top-6 sc:right-0 sc:w-32 sc:rounded-xl sc:p-3'),
            'shadow-lg'
          )}
        >
          <div className={TITLE}>Dialog</div>
          <div className={cx(line, 'sc:mt-2 sc:w-24')} />
          <div className={cx('sc:mt-3 sc:flex sc:justify-end')}>
            <span className={cx(BUTTON, 'sc:h-6 sc:rounded-md sc:px-2')}>OK</span>
          </div>
        </div>
      </div>
    </Example>
  );
}

// this many of the theme's one unit of space
const space = (units: number) => `calc(var(--spacing, 0.25rem) * ${String(units)})`;

// a form in a card, with the space itself hatched: the card's padding, the gap between two
// fields, and the gap from a label to its field. The boxes are solid, so what shows between
// them is the spacing
function SpacingExample() {
  const hatch: CSSProperties = {
    backgroundImage:
      'repeating-linear-gradient(45deg, rgb(128 128 128 / 0.7) 0 1px, transparent 1px 5px)',
  };
  const solid = cx('sc:bg-white sc:dark:bg-neutral-900');
  const field = (label: string) => (
    <div className={cx('sc:flex sc:flex-col')} style={{ gap: space(2) }}>
      <span
        className={cx(
          solid,
          'sc:w-fit sc:font-medium sc:text-neutral-900 sc:dark:text-neutral-100'
        )}
      >
        {label}
      </span>
      <div className={cx(FIELD, solid, 'sc:rounded-md')}>
        {label === 'Name' ? 'Acme' : 'm@example.com'}
      </div>
    </div>
  );
  return (
    <Example
      parts={[
        ['card padding', '6'],
        ['between fields', '4'],
        ['label to field', '2'],
      ]}
    >
      <div
        className={cx(
          'sc:box-border sc:rounded-xl sc:border sc:border-solid sc:border-neutral-400 sc:dark:border-neutral-500'
        )}
        style={{ ...hatch, padding: space(6) }}
      >
        <div className={cx('sc:flex sc:flex-col')} style={{ gap: space(4) }}>
          {field('Name')}
          {field('Email')}
          <div className={cx('sc:flex')} style={{ gap: space(2) }}>
            <span className={cx(BUTTON, 'sc:rounded-md')}>Save</span>
            <span className={cx(OUTLINE, solid, 'sc:rounded-md')}>Cancel</span>
          </div>
        </div>
      </div>
    </Example>
  );
}

const EXAMPLES: Record<ThemeScale['slug'], () => ReactNode> = {
  radius: RadiusExample,
  shadows: ShadowsExample,
  spacing: SpacingExample,
};

// a shadow as the browser reports it, without the layers Tailwind keeps for rings and insets,
// which are clear until a class fills them
const shadowLayers = (shadow: string) =>
  shadow
    .split(/,(?![^(]*\))/)
    .map(layer => layer.trim())
    .filter(layer => layer && !/^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px/.test(layer))
    .join(', ');

const px = (value: number) => `${String(Math.round(value * 100) / 100)}px`;

// what the page works a step out to, read from the shape that is drawn with it
function measure(scale: string | undefined, node: HTMLElement): string {
  if (scale === 'radius') return getComputedStyle(node).borderTopLeftRadius;
  if (scale === 'shadows') return shadowLayers(getComputedStyle(node).boxShadow) || 'none';
  return px(node.getBoundingClientRect().width);
}

// what the theme file says of a step, and where: its value, the dark theme's where it differs,
// and the line. A step the theme leaves alone is Tailwind's
function Written({ token }: { token: ThemeToken }) {
  if (token.value === undefined)
    return <div className={cx(CODE, 'sc:mt-0.5')}>Tailwind's default</div>;
  return (
    <>
      <div className={cx(CODE, 'sc:mt-0.5 sc:truncate')} title={token.value}>
        {token.value}
      </div>
      {token.dark && (
        <div className={cx(CODE, 'sc:truncate')} title={token.dark}>
          dark: {token.dark}
        </div>
      )}
      {token.source && <CopyPath path={token.source} className={cx('sc:mt-0.5')} />}
    </>
  );
}

// the shape a step is drawn as: with the class that uses it, or from its variable where the
// theme adds a step no Tailwind class is sure to be there for
function shape(scale: ThemeScale['slug'], token: ThemeToken) {
  const style: CSSProperties =
    token.className !== undefined
      ? {}
      : scale === 'radius'
        ? { borderRadius: `var(${token.variable})` }
        : { boxShadow: `var(${token.variable})` };
  const chrome =
    scale === 'radius'
      ? cx(
          'sc:size-12 sc:border sc:border-solid sc:border-neutral-600 sc:bg-neutral-300 sc:dark:border-neutral-300 sc:dark:bg-neutral-600'
        )
      : cx(
          'sc:box-border sc:size-12 sc:rounded-lg sc:border sc:border-solid sc:border-neutral-400 sc:bg-white sc:dark:border-neutral-500 sc:dark:bg-neutral-800'
        );
  return (
    <div
      data-stylebook-token={token.id}
      data-stylebook-scale={scale}
      className={withClass(chrome, token.className ?? '')}
      style={style}
    />
  );
}

function Steps({ scale, measured }: { scale: ThemeScale; measured: Record<string, string> }) {
  if (scale.slug === 'spacing') {
    return (
      <ul
        className={cx(
          'sc:m-0 sc:grid sc:list-none sc:grid-cols-[2.5rem_4rem_minmax(0,1fr)] sc:items-center sc:gap-x-3 sc:gap-y-1.5 sc:p-0'
        )}
      >
        {scale.tokens.map(token => (
          <li key={token.id} id={token.id} className={cx('sc:contents')}>
            <span className={NAME}>{token.name}</span>
            <span className={MEASURED}>{measured[token.id]}</span>
            <span
              data-stylebook-token={token.id}
              data-stylebook-scale={scale.slug}
              className={cx(
                'sc:block sc:h-2.5 sc:rounded-sm sc:bg-neutral-600 sc:dark:bg-neutral-300'
              )}
              style={{ width: space(Number(token.name)) }}
            />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul
      className={cx(
        'sc:m-0 sc:grid sc:list-none sc:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] sc:gap-x-5 sc:gap-y-6 sc:p-0',
        // room around a shadow, so one doesn't fall on the next
        scale.slug === 'shadows' && 'sc:gap-x-8 sc:gap-y-8'
      )}
    >
      {scale.tokens.map(token => (
        <li key={token.id} id={token.id} className={cx('sc:min-w-0 sc:scroll-mt-16')}>
          {shape(scale.slug, token)}
          <div className={cx(NAME, 'sc:mt-2')}>{token.className ?? token.variable}</div>
          <div className={cx(MEASURED, 'sc:truncate')} title={measured[token.id]}>
            {measured[token.id]}
          </div>
          <Written token={token} />
        </li>
      ))}
    </ul>
  );
}

export function ThemePage() {
  const { manifest } = useStylebook();
  useScrollToHash(true);
  // the steps as the page works them out, read once they are laid out and again when the theme
  // is switched, which can change every one
  const page = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<Record<string, string>>({});
  useLayoutEffect(() => {
    const read = () => {
      const nodes = page.current?.querySelectorAll<HTMLElement>('[data-stylebook-token]') ?? [];
      setMeasured(
        Object.fromEntries(
          [...nodes].map((node): [string, string] => [
            node.dataset.stylebookToken ?? '',
            measure(node.dataset.stylebookScale, node),
          ])
        )
      );
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [manifest.scales]);

  return (
    <div ref={page}>
      <PageTitle className={cx('sc:mb-6')}>Theme</PageTitle>
      {manifest.scales.map(scale => {
        const Shown = EXAMPLES[scale.slug];
        return (
          <section
            key={scale.slug}
            className={cx(
              'sc:border-0 sc:border-t sc:border-solid sc:border-neutral-200 sc:py-8 sc:dark:border-neutral-800'
            )}
          >
            <GroupCaption id={scale.slug}>{scale.label}</GroupCaption>
            {scale.base && (
              <div id={scale.base.id} className={cx('sc:mt-2 sc:max-w-sm sc:scroll-mt-16')}>
                <div className={cx(NAME, MUTED, 'sc:font-normal')}>
                  <span className={cx('sc:text-neutral-900 sc:dark:text-neutral-100', CHROME_MONO)}>
                    {scale.base.variable}
                  </span>
                </div>
                <Written token={scale.base} />
              </div>
            )}
            <div
              className={cx(
                'sc:mt-6 sc:grid sc:items-start sc:gap-x-12 sc:gap-y-8 sc:@3xl:grid-cols-[18rem_minmax(0,1fr)]'
              )}
            >
              <Shown />
              <Steps scale={scale} measured={measured} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
