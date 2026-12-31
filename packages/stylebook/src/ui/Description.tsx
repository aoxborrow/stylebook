import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { CHROME_FONT } from './Caption.tsx';
import { cx } from './cx.ts';

// what a component or a pattern says of itself, under its name: one line, cut where its room
// runs out, and a press shows the rest. One that fits is plain text, with nothing to press
export function Description({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // whether the line is cut, which is the element's to say: it changes with the page's width
  const watch = useCallback((changed: () => void) => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === 'undefined') return () => undefined;
    const observer = new ResizeObserver(changed);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const cut = useSyncExternalStore(
    watch,
    () => (ref.current ? ref.current.scrollWidth > ref.current.clientWidth : false),
    () => false
  );
  const pressable = cut || open;
  return (
    <button
      ref={ref}
      type="button"
      disabled={!pressable}
      aria-expanded={pressable ? open : undefined}
      title={cut ? text : undefined}
      onClick={() => setOpen(!open)}
      className={cx(
        'sc:m-0 sc:block sc:w-full sc:border-0 sc:bg-transparent sc:p-0 sc:text-left sc:text-xs sc:leading-4 sc:font-normal sc:tracking-normal sc:text-neutral-500 sc:select-text sc:dark:text-neutral-400',
        open ? 'sc:whitespace-normal' : 'sc:truncate',
        pressable && 'sc:cursor-pointer sc:hover:text-black sc:dark:hover:text-white',
        CHROME_FONT,
        className
      )}
    >
      {text}
    </button>
  );
}
