import {
  Component,
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import type { VariantDimension, VariantSet } from '../manifest.ts';
import { ERROR } from './Boundary.tsx';
import { CHROME_MONO, ItemCaption } from './Caption.tsx';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';
import { KIND_ICONS } from './kinds.ts';
import { variantsName } from './nav.ts';

// a generated story: a component's variants, drawn from its cva with nothing written for them.
// Each dimension is a row of its values, the others left at their defaults, and the first two
// dimensions are also a grid of every pair

type Props = Record<string, unknown>;

// a variant's key as the prop's value: cva's true and false keys are the booleans
const asProp = (value: string) => (value === 'true' ? true : value === 'false' ? false : value);

// shadcn names a square, icon-only size icon, icon-sm and so on: text would spill out of it
const isIconSize = (value: string) => /^icon(-|$)/.test(value);

// the most cells the grid of two dimensions may have: past it the rows are enough
const GRID_LIMIT = 64;

const LABEL = cx(
  'sc:text-[10px] sc:leading-tight sc:text-neutral-400 sc:dark:text-neutral-500',
  CHROME_MONO
);

// a generated story that can't render (a part that needs its parent around it, a component
// that needs data) is left off the page: nobody wrote it, so there is nothing to fix. One
// listed by a tag in its own file was asked for, and shows its error
class Quiet extends Component<
  { strict: boolean; name: string; children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    if (!this.props.strict) return null;
    return (
      <div className={ERROR}>
        {this.props.name}: {this.state.error.message}
      </div>
    );
  }
}

export function Variants({
  set,
  Component: Shown,
  id,
  strict = false,
}: {
  set: VariantSet;
  // the component, from its own module
  Component: ComponentType<Props>;
  id: string;
  // show an error in place of hiding the story
  strict?: boolean;
}) {
  // a component that draws nothing by itself (a part placed against its parent, one that
  // waits for data) leaves every cell empty: the story is left off the page then, as one that
  // throws is. Without a layout to measure (a test's document) nothing is hidden
  const figure = useRef<HTMLElement>(null);
  const [empty, setEmpty] = useState(false);
  useLayoutEffect(() => {
    const node = figure.current;
    if (!node || node.offsetWidth === 0) return;
    const cells = [...node.querySelectorAll<HTMLElement>('[data-stylebook-cell]')];
    setEmpty(cells.length > 0 && cells.every(cell => cell.offsetHeight === 0));
  }, [set, Shown]);

  const cell = (props: Record<string, string>) => {
    const icon = Object.values(props).some(isIconSize);
    return (
      <div data-stylebook-cell>
        <Shown
          {...Object.fromEntries(
            Object.entries(props).map(([prop, value]) => [prop, asProp(value)])
          )}
        >
          {icon ? '+' : (set.sample ?? set.component)}
        </Shown>
      </div>
    );
  };
  const value = (dimension: VariantDimension, name: string) => (
    <ItemCaption className={cx('sc:mb-1')}>
      {name}
      {dimension.default === name && name !== 'default' && ' · default'}
    </ItemCaption>
  );
  const [first, second] = set.dimensions;
  const grid = second !== undefined && first.values.length * second.values.length <= GRID_LIMIT;
  const name = variantsName(set);
  if (empty && !strict) return null;
  return (
    <Quiet strict={strict} name={name}>
      <figure ref={figure} id={id} className={cx('sc:m-0 sc:w-full sc:max-w-full sc:scroll-mt-16')}>
        <figcaption className={cx('sc:mb-2')}>
          <ItemCaption icon={KIND_ICONS.variants} className={cx('sc:mb-1')}>
            {name}
          </ItemCaption>
          <CopyPath path={set.source} />
        </figcaption>
        {set.dimensions.length === 0 && cell({})}
        <div className={cx('sc:grid sc:gap-x-6 sc:gap-y-5 sc:@2xl:grid-cols-[5rem_minmax(0,1fr)]')}>
          {set.dimensions.map(dimension => (
            <Fragment key={dimension.prop}>
              <div className={LABEL}>{dimension.prop}</div>
              <div
                className={cx(
                  'sc:flex sc:min-w-0 sc:flex-wrap sc:items-start sc:gap-x-6 sc:gap-y-4'
                )}
              >
                {dimension.values.map(name => (
                  <div key={name}>
                    {value(dimension, name)}
                    {cell({ [dimension.prop]: name })}
                  </div>
                ))}
              </div>
            </Fragment>
          ))}
          {grid && (
            <>
              <div className={LABEL}>
                {first.prop} × {second.prop}
              </div>
              <div className={cx('sc:min-w-0 sc:overflow-x-auto')}>
                <div
                  className={cx(
                    'sc:grid sc:w-max sc:items-center sc:justify-items-start sc:gap-x-4 sc:gap-y-3'
                  )}
                  style={{
                    gridTemplateColumns: `repeat(${String(second.values.length + 1)}, auto)`,
                  }}
                >
                  <span />
                  {second.values.map(column => (
                    <span key={column} className={LABEL}>
                      {column}
                    </span>
                  ))}
                  {first.values.map(row => (
                    <Fragment key={row}>
                      <span className={LABEL}>{row}</span>
                      {second.values.map(column => (
                        <Fragment key={column}>
                          {cell({ [first.prop]: row, [second.prop]: column })}
                        </Fragment>
                      ))}
                    </Fragment>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </figure>
    </Quiet>
  );
}
