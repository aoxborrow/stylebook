import { useEffect, useState } from 'react';
import { CHROME_MONO } from './Caption.tsx';
import { cx } from './cx.ts';
import { CheckIcon, CopyIcon } from './icons.tsx';

// where a thing in the stylebook lives in the code (a file, or a file and a line), tiny under
// its name, with a button that copies it. On one line it takes no width of its own and is
// cut at its start, so its end, the file's name and the line, stays in view; wrap breaks it
// over lines in place of cutting it
export function CopyPath({
  path,
  wrap,
  className,
}: {
  path: string;
  wrap?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const Icon = copied ? CheckIcon : CopyIcon;
  return (
    <div
      className={cx(
        'sc:flex sc:items-start sc:gap-1 sc:text-[10px] sc:leading-tight sc:font-normal sc:tracking-normal sc:text-neutral-400 sc:dark:text-neutral-500',
        !wrap && 'sc:w-0 sc:min-w-full',
        CHROME_MONO,
        className
      )}
    >
      {wrap ? (
        <span className={cx('sc:min-w-0 sc:break-all')}>{path}</span>
      ) : (
        // right to left, so the cut is at the start, with the path itself kept left to right
        <span className={cx('sc:min-w-0 sc:truncate sc:text-left sc:[direction:rtl]')} title={path}>
          <bdo dir="ltr">{path}</bdo>
        </span>
      )}
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard.writeText(path).then(() => setCopied(true));
        }}
        aria-label={`Copy ${path}`}
        className={cx(
          'sc:shrink-0 sc:cursor-pointer sc:rounded-sm sc:border-0 sc:bg-transparent sc:p-0 sc:text-inherit sc:hover:text-black sc:dark:hover:text-white'
        )}
      >
        <Icon className={cx('sc:size-3')} />
      </button>
    </div>
  );
}
