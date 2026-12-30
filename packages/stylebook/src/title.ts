import type { Manifest } from './manifest.ts';

// what a page of the stylebook is called, by its own path ('/components/layout'): nothing for
// the first page, and 'Not found' for an address the stylebook doesn't have. No part of the
// page is needed to say it, so a server can
export function pageName(manifest: Manifest, path: string): string | undefined {
  const [, section, slug] = path.replace(/\/+$/, '').split('/');
  if (section === undefined || section === '') return undefined;
  if (slug === undefined) {
    if (section === 'patterns') return 'Patterns';
    if (section === 'typography') return 'Typography';
    if (section === 'icons') return 'Icons';
    if (section === 'theme') return 'Theme';
  }
  if (section === 'components') {
    const category = manifest.categories.find(candidate => candidate.slug === slug);
    if (category) return category.name;
  }
  if (section === 'pages') {
    const page = manifest.pages.find(candidate => candidate.slug === slug);
    if (page) return page.label;
  }
  if (section === 'colors') {
    // the colors' own address opens the first of their pages
    const colors = slug === undefined ? manifest.colors[0] : undefined;
    const page = colors ?? manifest.colors.find(candidate => candidate.slug === slug);
    if (page) return `${page.label} · Colors`;
  }
  return 'Not found';
}

// the tab's title for a page of the stylebook: 'Layout · Stylebook'. The component sets it as
// it goes from page to page. A site whose framework writes the title itself (Next.js, from a
// page's metadata) gives it this one, so the two agree
export function pageTitle(manifest: Manifest, path: string): string {
  const name = pageName(manifest, path);
  return name ? `${name} · ${manifest.title}` : manifest.title;
}
