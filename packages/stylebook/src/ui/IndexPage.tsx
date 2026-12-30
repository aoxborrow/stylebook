import { CHROME_FONT, GroupCaption } from './Caption.tsx';
import { useStylebook } from './context.ts';
import { cx } from './cx.ts';
import { categoryHref, componentHref } from './nav.ts';
import { Link } from './router.tsx';

// the stylebook's first view: the components that have stories, by category. A category links to
// its page and a component to its place there. It renders none of them, so it opens at once
// however many there are
export function IndexPage() {
  const { manifest } = useStylebook();
  if (manifest.categories.length === 0) {
    return (
      <p
        className={cx(
          'sc:m-0 sc:text-[13px] sc:text-neutral-500 sc:dark:text-neutral-400',
          CHROME_FONT
        )}
      >
        No stories yet: a file named Component.stories.tsx beside a component shows up here.
      </p>
    );
  }
  return (
    <>
      {manifest.categories.map(category => (
        <section key={category.slug} className={cx('sc:mb-10')}>
          <GroupCaption className={cx('sc:mb-3')}>
            <Link
              to={categoryHref(category)}
              className={cx(
                'sc:text-inherit sc:no-underline sc:hover:text-black sc:dark:hover:text-white'
              )}
            >
              {category.name} →
            </Link>
          </GroupCaption>
          <ul
            className={cx(
              'sc:m-0 sc:grid sc:list-none sc:gap-x-8 sc:gap-y-0.5 sc:p-0 sc:@lg:grid-cols-2 sc:@3xl:grid-cols-3 sc:@6xl:grid-cols-4'
            )}
          >
            {category.components.map(component => (
              <li key={component.slug}>
                <Link
                  to={componentHref(category, component)}
                  className={cx(
                    'sc:flex sc:items-baseline sc:justify-between sc:gap-3 sc:rounded-md sc:px-2 sc:py-1 sc:text-sm sc:leading-5 sc:font-normal sc:tracking-normal sc:text-neutral-800 sc:no-underline',
                    'sc:hover:bg-neutral-100 sc:hover:text-black sc:dark:text-neutral-200 sc:dark:hover:bg-neutral-800 sc:dark:hover:text-white',
                    CHROME_FONT
                  )}
                >
                  {component.name}
                  <span
                    className={cx(
                      'sc:text-[11px] sc:text-neutral-400 sc:tabular-nums sc:dark:text-neutral-500'
                    )}
                  >
                    {component.stories.length}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
