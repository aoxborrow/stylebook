import type { ComponentType, ReactNode } from 'react';
import { cx } from './cx.ts';

// the stylebook's own text is set in the system's fonts and in neutral grays, never the site's,
// so a caption can't be mistaken for part of what it labels
export const CHROME_FONT = cx('sc:[font-family:ui-sans-serif,system-ui,sans-serif]');
export const CHROME_MONO = cx('sc:[font-family:ui-monospace,SFMono-Regular,Menlo,monospace]');

// a page's own name, at its top
export function PageTitle({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <h1
      className={cx(
        'sc:m-0 sc:text-xl sc:leading-7 sc:font-semibold sc:tracking-normal sc:text-neutral-900 sc:dark:text-neutral-100',
        CHROME_FONT,
        className
      )}
    >
      {children}
    </h1>
  );
}

// the stylebook's only chrome around what it shows: a small label above a group, a name beside
// a component or above a pattern, and a smaller label above a single item
export function GroupCaption({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className={cx(
        'sc:m-0 sc:scroll-mt-16 sc:text-xs sc:leading-4 sc:font-semibold sc:tracking-widest sc:text-neutral-400 sc:uppercase sc:dark:text-neutral-500',
        CHROME_FONT,
        className
      )}
    >
      {children}
    </h2>
  );
}

type Icon = ComponentType<{ className?: string }>;

export function NameCaption({
  icon: Icon,
  className,
  children,
}: {
  // what the named thing is (kinds.ts)
  icon?: Icon;
  className?: string;
  children: ReactNode;
}) {
  return (
    <h3
      className={cx(
        'sc:m-0 sc:text-sm sc:leading-5 sc:font-semibold sc:tracking-normal sc:text-neutral-900 sc:dark:text-neutral-100',
        Icon && 'sc:flex sc:items-center sc:gap-1.5',
        CHROME_FONT,
        className
      )}
    >
      {Icon && (
        <Icon
          className={cx('sc:size-3.5 sc:shrink-0 sc:text-neutral-400 sc:dark:text-neutral-500')}
        />
      )}
      {children}
    </h3>
  );
}

export function ItemCaption({
  icon: Icon,
  className,
  children,
}: {
  icon?: Icon;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        'sc:mb-1.5 sc:text-[11px] sc:leading-none sc:font-normal sc:tracking-normal sc:text-neutral-400 sc:dark:text-neutral-500',
        Icon && 'sc:flex sc:items-center sc:gap-1',
        CHROME_FONT,
        className
      )}
    >
      {Icon && <Icon className={cx('sc:size-3 sc:shrink-0')} />}
      {children}
    </div>
  );
}
