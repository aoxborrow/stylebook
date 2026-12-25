import { GroupCaption, ItemCaption } from './Caption.tsx';
import { useScrollToHash, useShowcase } from './context.ts';
import { cx } from './cx.ts';

// the showcase's type: the scale, weights, families, tracking and text colors, each line set in
// the classes it names. The classes are the site's (Tailwind's, and the ones its config adds),
// so a line shows what that class does there. A long sample is cut, never wrapped
export function TypographyPage() {
  const { manifest } = useShowcase();
  const { sample, sections } = manifest.typography;
  useScrollToHash(true);
  return (
    <div
      className={cx(
        'sc:grid sc:grid-cols-[minmax(0,1fr)] sc:gap-x-16 sc:gap-y-14 sc:@5xl:grid-cols-2'
      )}
    >
      {sections.map(section => (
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
      ))}
    </div>
  );
}
