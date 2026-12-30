import { GroupCaption, ItemCaption } from './Caption.tsx';
import { useScrollToHash, useStylebook } from './context.ts';
import { cx } from './cx.ts';
import { ProseSample } from './ProseSample.tsx';

// the stylebook's type: the project's prose classes on one article, then the scale, weights,
// families, tracking and text colors, each line set in the classes it names. The classes are
// the site's (Tailwind's, and the ones its config adds), so a line shows what that class does
// there. A long sample is cut, never wrapped
export function TypographyPage() {
  const { manifest } = useStylebook();
  const { sample, prose, sections } = manifest.typography;
  useScrollToHash(true);
  const lines = sections.map(section => (
    <section key={section.id}>
      <GroupCaption id={section.id}>{section.label}</GroupCaption>
      <div className={cx('sc:mt-5 sc:space-y-4')}>
        {section.specimens.map(specimen => (
          <div key={specimen.name}>
            <ItemCaption>{specimen.name}</ItemCaption>
            <div
              className={specimen.className}
              style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'pre' }}
            >
              {specimen.sample ?? sample}
            </div>
          </div>
        ))}
      </div>
    </section>
  ));
  if (prose.length === 0) {
    return (
      <div
        className={cx(
          'sc:grid sc:grid-cols-[minmax(0,1fr)] sc:gap-x-16 sc:gap-y-14 sc:@5xl:grid-cols-2'
        )}
      >
        {lines}
      </div>
    );
  }
  // with prose, the articles are a column of their own beside the lines where there is room
  return (
    <div
      className={cx(
        'sc:grid sc:grid-cols-[minmax(0,1fr)] sc:gap-x-16 sc:gap-y-14 sc:@6xl:grid-cols-[minmax(0,44rem)_minmax(0,1fr)]'
      )}
    >
      <div className={cx('sc:space-y-14')}>
        {prose.map(entry => (
          <section key={entry.id}>
            <GroupCaption id={entry.id}>{entry.label}</GroupCaption>
            <ItemCaption className={cx('sc:mt-1')}>{entry.className}</ItemCaption>
            {/* the class alone, with its own width: nothing of the stylebook's is on the article */}
            <article className={entry.className} style={{ marginTop: 20 }}>
              <ProseSample anchor={entry.id} short={entry.short} />
            </article>
          </section>
        ))}
      </div>
      <div className={cx('sc:space-y-14')}>{lines}</div>
    </div>
  );
}
