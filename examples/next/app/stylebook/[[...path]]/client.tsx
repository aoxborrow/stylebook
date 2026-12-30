'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Stylebook, type Loaders, type Manifest } from '@aoxborrow/stylebook';

// a file's path from its folder, without the ending the import below fixes
const within = (file: string, folder: string, ending: string) =>
  file.slice(folder.length, -ending.length);

// the imports are written with both ends of the path fixed, so the bundler finds every stories
// file under components/ and every pattern under patterns/, and gives each a chunk of its own.
// A component's own file is loaded for the variants the stylebook generates. That import takes
// in every file under components/ as client code: a site with server-only components there
// names the folder of the ones with variants instead (components/ui)
const loaders: Loaders = {
  stories: file =>
    import(`../../../components/${within(file, 'components/', '.stories.tsx')}.stories.tsx`),
  component: file => import(`../../../components/${within(file, 'components/', '.tsx')}.tsx`),
  pattern: file =>
    import(`../../../patterns/${within(file, 'patterns/', '.pattern.tsx')}.pattern.tsx`),
};

export function StylebookClient({ manifest }: { manifest: Manifest }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Stylebook
      manifest={manifest}
      loaders={loaders}
      basePath="/stylebook"
      pathname={pathname}
      navigate={href => router.push(href)}
    />
  );
}
