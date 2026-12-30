import { slug } from '../csf.tsx';
import type { ColorPage, Manifest, TypeSection, TypeSpecimen } from '../manifest.ts';
import type { ResolvedConfig } from './config.ts';

// the typography page: the type scale, weights, families, tracking and text colors, each line
// set in the classes it names. The classes are Tailwind's, which the project's CSS has to hold:
// specimens.css lists the ones here, and a class the config names is found in the config file

const SAMPLE = 'The quick brown fox jumps over the lazy dog';

const classes = (names: string[], extra = ''): TypeSpecimen[] =>
  names.map(name => ({ name, className: extra ? `${name} ${extra}` : name }));

const SIZES = classes(
  [
    'text-xs',
    'text-sm',
    'text-base',
    'text-lg',
    'text-xl',
    'text-2xl',
    'text-3xl',
    'text-4xl',
    'text-5xl',
  ],
  'font-medium'
);

const WEIGHTS = classes(
  [
    'font-thin',
    'font-extralight',
    'font-light',
    'font-normal',
    'font-medium',
    'font-semibold',
    'font-bold',
    'font-extrabold',
    'font-black',
  ],
  'text-lg'
);

const TRACKING: TypeSpecimen[] = [
  ...classes(
    ['tracking-tighter', 'tracking-tight', 'tracking-normal', 'tracking-wide'],
    'text-base font-semibold'
  ),
  {
    name: 'tracking-widest uppercase',
    className: 'tracking-widest uppercase text-base font-semibold',
  },
];

// the tokens that color text, where the theme has them
const TEXT_TOKENS = [
  'foreground',
  'card-foreground',
  'secondary-foreground',
  'accent-foreground',
  'muted-foreground',
  'primary',
  'destructive',
];

export function scanTypography(
  config: ResolvedConfig,
  colors: ColorPage[]
): Manifest['typography'] {
  const set = config.typography;
  const tokens = new Set(colors.flatMap(page => page.tokens.map(token => token.name)));
  const textColors =
    set.colors ??
    TEXT_TOKENS.filter(name => tokens.has(name)).map(name => ({
      name,
      className: `text-${name} text-base font-medium`,
    }));
  const sections: TypeSection[] = [
    { id: 'type-scale', label: 'Type scale', specimens: SIZES },
    { id: 'theme-sizes', label: 'Theme sizes', specimens: set.sizes ?? [] },
    { id: 'weights', label: 'Weights', specimens: WEIGHTS },
    {
      id: 'families',
      label: 'Families and figures',
      specimens: [
        { name: 'font-sans', className: 'font-sans text-lg' },
        ...(set.families ?? []),
        {
          name: 'font-mono',
          className: 'font-mono text-base',
          sample: 'GET /api/v1/scans/42 HTTP/1.1 203.0.113.42',
        },
        {
          name: 'tabular-nums',
          className: 'tabular-nums text-base',
          sample: '1,111.11 ms\n8,888.88 ms',
        },
      ],
    },
    { id: 'tracking', label: 'Tracking', specimens: TRACKING },
    { id: 'text-colors', label: 'Text colors', specimens: textColors },
  ];
  // two prose classes of one name keep ids of their own
  const ids = new Set<string>();
  const prose = (set.prose ?? []).map(({ name, className, short }) => {
    const base = slug(name) || 'prose';
    let id = base;
    for (let n = 2; ids.has(id) || sections.some(section => section.id === id); n++) {
      id = `${base}-${String(n)}`;
    }
    ids.add(id);
    return { id, label: name, className, short };
  });
  return {
    sample: set.sample ?? SAMPLE,
    prose,
    sections: sections.filter(section => section.specimens.length > 0),
  };
}
