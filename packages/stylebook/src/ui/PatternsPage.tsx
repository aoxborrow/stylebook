import type { ComponentType } from 'react';
import { Boundary, ERROR } from './Boundary.tsx';
import { GroupCaption } from './Caption.tsx';
import { useLoaded, useScrollToHash, useStylebook } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';
import { Description } from './Description.tsx';

// the stylebook's patterns: components in use, each under its name and the file it is written
// in. A pattern is for judging the theme on many components at once, and may use any markup
// around them. The page shows every <Name>.pattern.tsx the scanner found, so a new pattern is
// a new file and nothing else
export function PatternsPage() {
  const { manifest, loaders } = useStylebook();
  const loaded = useLoaded<ComponentType>(
    manifest.patterns.map(pattern => pattern.file),
    async file => (await loaders.pattern(file)).default
  );
  useScrollToHash(loaded !== undefined);
  return (
    <>
      {manifest.patterns.map(pattern => {
        const Pattern = loaded?.[pattern.file]?.value;
        const error = loaded?.[pattern.file]?.error;
        return (
          <section key={pattern.id} className={cx('sc:mb-16')}>
            <GroupCaption id={pattern.id}>{pattern.name}</GroupCaption>
            {pattern.description && (
              <Description text={pattern.description} className={cx('sc:mt-1.5 sc:max-w-3xl')} />
            )}
            <CopyPath path={pattern.file} className={cx('sc:mt-1 sc:mb-5')} />
            {error && <div className={ERROR}>{error}</div>}
            {Pattern && (
              <Boundary name={pattern.name}>
                <Pattern />
              </Boundary>
            )}
          </section>
        );
      })}
    </>
  );
}
