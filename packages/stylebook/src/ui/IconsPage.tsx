import type { ComponentType } from 'react';
import type { IconGroup, IconUse } from '../manifest.ts';
import { ERROR } from './Boundary.tsx';
import { CHROME_FONT, CHROME_MONO, GroupCaption, ItemCaption, PageTitle } from './Caption.tsx';
import { useLoaded, useScrollToHash, useStylebook } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';
import { iconId } from './nav.ts';

type IconComponent = ComponentType<{ className?: string; style?: React.CSSProperties }>;

const isComponent = (value: unknown): value is IconComponent =>
  typeof value === 'function' ||
  (typeof value === 'object' && value !== null && '$$typeof' in value);

interface Shown extends IconUse {
  Icon: IconComponent;
}

const NOTE = cx(
  'sc:text-[10px] sc:leading-tight sc:text-neutral-400 sc:dark:text-neutral-500',
  CHROME_MONO
);

const uses = (icon: IconUse) =>
  icon.files.length === 0
    ? 'not imported'
    : `${String(icon.files.length)} ${icon.files.length === 1 ? 'file' : 'files'}`;

// an icon in the page's own color, as the site would draw it, with its name to copy and how
// many files import it; its title lists them
function IconCell({ group, icon }: { group: IconGroup; icon: Shown }) {
  return (
    <li
      id={iconId(group.id, icon.name)}
      title={icon.files.join('\n') || undefined}
      className={cx('sc:min-w-0 sc:scroll-mt-16')}
    >
      <div
        className={cx(
          'sc:flex sc:h-14 sc:items-center sc:justify-center sc:rounded-md sc:inset-ring sc:inset-ring-black/5 sc:dark:inset-ring-white/10'
        )}
      >
        <icon.Icon style={{ width: 24, height: 24 }} />
      </div>
      {group.custom ? (
        <>
          <div
            className={cx(
              'sc:mt-1.5 sc:truncate sc:text-[12px] sc:leading-4 sc:font-medium sc:text-neutral-900 sc:dark:text-neutral-100',
              CHROME_FONT
            )}
          >
            {icon.name}
          </div>
          <CopyPath path={`${group.source}/${icon.name}.tsx`} className={cx('sc:mt-0.5')} />
        </>
      ) : (
        <CopyPath
          path={icon.name}
          className={cx('sc:mt-1.5 sc:text-neutral-700 sc:dark:text-neutral-300')}
        />
      )}
      <div className={cx('sc:mt-0.5', NOTE)}>{uses(icon)}</div>
    </li>
  );
}

function IconGrid({ group, icons }: { group: IconGroup; icons: Shown[] }) {
  return (
    <ul
      className={cx(
        'sc:m-0 sc:grid sc:list-none sc:grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] sc:gap-x-3 sc:gap-y-5 sc:p-0'
      )}
    >
      {icons.map(icon => (
        <IconCell key={icon.name} group={group} icon={icon} />
      ))}
    </ul>
  );
}

// the stylebook's icons: the project's own first, then each family, showing only the icons the
// code imports. The ones only stories and stylebook files import come after the site's, and the
// project's own that nothing imports come last
export function IconsPage() {
  const { manifest, loaders } = useStylebook();
  const groups = manifest.icons;
  const loaded = useLoaded<Record<string, unknown>>(
    groups.map(group => group.id),
    async id => {
      const group = groups.find(candidate => candidate.id === id);
      return group && loaders.icons ? loaders.icons(group) : {};
    }
  );
  useScrollToHash(loaded !== undefined);
  return (
    <>
      <PageTitle className={cx('sc:mb-6')}>Icons</PageTitle>
      {groups.map(group => {
        const exports = loaded?.[group.id]?.value ?? {};
        const error = loaded?.[group.id]?.error;
        // a name that turns out to be no component (a helper the package exports) is left out
        const icons = group.icons.flatMap(icon => {
          const Icon = exports[icon.name];
          return isComponent(Icon) ? [{ ...icon, Icon }] : [];
        });
        const parts = [
          { label: undefined, icons: icons.filter(icon => icon.siteFiles > 0) },
          {
            label: 'Only in stories and stylebook files',
            icons: icons.filter(icon => icon.siteFiles === 0 && icon.files.length > 0),
          },
          { label: 'Not imported', icons: icons.filter(icon => icon.files.length === 0) },
        ].filter(part => part.icons.length > 0);
        return (
          <section
            key={group.id}
            className={cx(
              'sc:border-0 sc:border-t sc:border-solid sc:border-neutral-200 sc:py-6 sc:dark:border-neutral-800'
            )}
          >
            <GroupCaption id={group.id}>
              {group.label}{' '}
              <span className={cx('sc:font-normal sc:tabular-nums')}>{group.icons.length}</span>
            </GroupCaption>
            <CopyPath path={group.source} className={cx('sc:mt-1 sc:mb-4')} />
            {error && <div className={ERROR}>{error}</div>}
            {group.icons.length === 0 && (
              <p
                className={cx(
                  'sc:m-0 sc:text-[12px] sc:leading-4 sc:text-neutral-400 sc:dark:text-neutral-500',
                  CHROME_FONT
                )}
              >
                {group.custom
                  ? `No icons of the project's own yet: a component in ${group.source} shows up here.`
                  : `Nothing imports from ${group.source}.`}
              </p>
            )}
            {parts.map((part, index) => (
              <div key={part.label ?? 'site'} className={cx(index > 0 && 'sc:mt-8')}>
                {part.label && (
                  <ItemCaption className={cx('sc:mb-3')}>
                    {part.label} <span className={cx('sc:tabular-nums')}>{part.icons.length}</span>
                  </ItemCaption>
                )}
                <IconGrid group={group} icons={part.icons} />
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
