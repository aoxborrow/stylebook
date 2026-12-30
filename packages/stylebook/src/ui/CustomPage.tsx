import type { ComponentType } from 'react';
import type { ManifestPage } from '../manifest.ts';
import { Boundary, ERROR } from './Boundary.tsx';
import { PageTitle } from './Caption.tsx';
import { useLoaded, useScrollToHash, useStylebook } from './context.ts';
import { CopyPath } from './CopyPath.tsx';
import { cx } from './cx.ts';

// the component a page's module gives: its default export, or the export named as its file is
// (ToolColors.tsx exports ToolColors)
export function pageComponent(file: string, module: Record<string, unknown>) {
  const name =
    file
      .split('/')
      .pop()
      ?.replace(/\.[a-z]+$/, '') ?? '';
  const found = module.default ?? module[name];
  if (typeof found !== 'function') {
    throw new Error(`${file} has no default export, and none named ${name}`);
  }
  return found as ComponentType;
}

// a page of the project's own, which the config lists: for what a site has that no other page
// of the stylebook covers. Under its name and the file it is written in, the component draws
// what it likes
export function CustomPage({ page }: { page: ManifestPage }) {
  const { loaders } = useStylebook();
  const loaded = useLoaded<ComponentType>([page.file], async file => {
    if (!loaders.page) throw new Error('the stylebook was given no loader for pages');
    return pageComponent(file, await loaders.page(file));
  });
  useScrollToHash(loaded !== undefined);
  const Page = loaded?.[page.file]?.value;
  const error = loaded?.[page.file]?.error;
  return (
    <>
      <PageTitle>{page.label}</PageTitle>
      <CopyPath path={page.file} className={cx('sc:mt-1 sc:mb-6')} />
      {error && <div className={ERROR}>{error}</div>}
      {Page && (
        <Boundary name={page.label}>
          <Page />
        </Boundary>
      )}
    </>
  );
}
