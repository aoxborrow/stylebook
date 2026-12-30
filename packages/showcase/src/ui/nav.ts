import { slug } from '../csf.tsx';
import type { Manifest, ManifestCategory, ManifestComponent, VariantSet } from '../manifest.ts';
import type { Kind } from './kinds.ts';

// what the showcase's side panel lists and its search looks through, made from the manifest.
// Every address is the showcase's own path ('/patterns#bento'), which a Link puts under the base

export interface NavItem {
  label: string;
  href: string;
  count?: number;
  items?: NavItem[];
}

export interface NavSection {
  label: string;
  href: string;
  // a count beside the section's name
  note?: string;
  // its list starts closed in the panel
  closed?: boolean;
  items: NavItem[];
}

// everything the showcase shows that has a name
export interface SearchEntry {
  kind: Kind;
  label: string;
  href: string;
  // where it is: its category, its component, its page
  path: string;
}

export const COMPONENTS = '/';
export const PATTERNS = '/patterns';
export const TYPOGRAPHY = '/typography';
export const ICONS = '/icons';
export const COLORS = '/colors';
export const THEME = '/theme';

export const categoryHref = (category: Pick<ManifestCategory, 'slug'>) =>
  `/components/${category.slug}`;
export const componentHref = (category: ManifestCategory, component: ManifestComponent) =>
  `${categoryHref(category)}#${component.slug}`;
// a generated story's anchor: the component's, then the part of it the variants are of
export const variantsId = (component: ManifestComponent, set: VariantSet) =>
  `${component.slug}--variants-${slug(set.component)}${set.name ? `-${slug(set.name)}` : ''}`;
// and its name: the component alone where it has no variants and is only drawn once
export const variantsName = (set: VariantSet) =>
  set.dimensions.length > 0 ? `${set.component} variants` : set.component;
export const colorPageHref = (page: { slug: string }) => `${COLORS}/${page.slug}`;
// a scale's place on the theme's page, and a step's
export const scaleHref = (scale: { slug: string }) => `${THEME}#${scale.slug}`;
export const iconId = (group: string, name: string) => `icon-${group}-${name.toLowerCase()}`;

const count = (items: unknown[]) => String(items.length);

export function buildNav(manifest: Manifest): NavSection[] {
  const components = manifest.categories.flatMap(category => category.components);
  const sections: (NavSection | false)[] = [
    {
      label: 'Components',
      href: COMPONENTS,
      note: count(components),
      // a category is a page, and the panel lists its components while it is open
      items: manifest.categories.map(category => ({
        label: category.name,
        href: categoryHref(category),
        count: category.components.length,
        items: category.components.map(component => ({
          label: component.name,
          href: componentHref(category, component),
        })),
      })),
    },
    manifest.patterns.length > 0 && {
      label: 'Patterns',
      href: PATTERNS,
      note: count(manifest.patterns),
      items: manifest.patterns.map(pattern => ({
        label: pattern.name,
        href: `${PATTERNS}#${pattern.id}`,
      })),
    },
    {
      label: 'Typography',
      href: TYPOGRAPHY,
      closed: true,
      items: manifest.typography.sections.map(section => ({
        label: section.label,
        href: `${TYPOGRAPHY}#${section.id}`,
      })),
    },
    {
      label: 'Icons',
      href: ICONS,
      closed: true,
      items: manifest.icons.map(group => ({
        label: group.label,
        href: `${ICONS}#${group.id}`,
        count: group.icons.length,
      })),
    },
    manifest.colors.length > 0 && {
      label: 'Colors',
      href: COLORS,
      closed: true,
      items: manifest.colors.map(page => ({
        label: page.label,
        href: colorPageHref(page),
        count: page.palettes.length + page.tokens.length,
      })),
    },
    // the theme's other scales share a page: each is a few steps and a small example
    {
      label: 'Theme',
      href: THEME,
      closed: true,
      items: manifest.scales.map(scale => ({
        label: scale.label,
        href: scaleHref(scale),
        count: scale.tokens.length,
      })),
    },
  ];
  return sections.filter(section => section !== false);
}

export function buildSearch(manifest: Manifest): SearchEntry[] {
  return [
    ...manifest.categories.flatMap(category =>
      category.components.flatMap(component => [
        {
          kind: 'component' as const,
          label: component.name,
          href: componentHref(category, component),
          path: category.name,
        },
        ...component.stories.map(story => ({
          kind: 'story' as const,
          label: story.name,
          href: `${categoryHref(category)}#${story.id}`,
          path: `${category.name} / ${component.name}`,
        })),
        ...component.variants.map(set => ({
          kind: 'variants' as const,
          label: variantsName(set),
          href: `${categoryHref(category)}#${variantsId(component, set)}`,
          path: `${category.name} / ${component.name}`,
        })),
      ])
    ),
    ...manifest.patterns.map(pattern => ({
      kind: 'pattern' as const,
      label: pattern.name,
      href: `${PATTERNS}#${pattern.id}`,
      path: 'Patterns',
    })),
    ...manifest.typography.sections.map(section => ({
      kind: 'type' as const,
      label: section.label,
      href: `${TYPOGRAPHY}#${section.id}`,
      path: 'Typography',
    })),
    ...manifest.colors.flatMap(page =>
      [...page.tokens, ...page.palettes].map(color => ({
        kind: 'color' as const,
        label: color.name,
        href: `${colorPageHref(page)}#${color.id}`,
        path: `Colors / ${page.label}`,
      }))
    ),
    ...manifest.scales.flatMap(scale =>
      scale.tokens.map(token => ({
        kind: 'token' as const,
        // a step by the class that uses it (rounded-lg), or else by its number (spacing 4)
        label: token.className ?? `${scale.label.toLowerCase()} ${token.name}`,
        href: `${THEME}#${token.id}`,
        path: `Theme / ${scale.label}`,
      }))
    ),
    ...manifest.icons.flatMap(group =>
      group.icons.map(icon => ({
        kind: 'icon' as const,
        label: icon.name,
        href: `${ICONS}#${iconId(group.id, icon.name)}`,
        path: `Icons / ${group.label}`,
      }))
    ),
  ];
}
