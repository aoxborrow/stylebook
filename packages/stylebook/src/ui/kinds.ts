import {
  BookmarkIcon,
  ComponentIcon,
  FileIcon,
  LayoutGridIcon,
  LayoutTemplateIcon,
  PaletteIcon,
  ShapesIcon,
  SlidersHorizontalIcon,
  TypeIcon,
} from './icons.tsx';

// what a thing in the stylebook is, by the icon beside its name, on the pages and in the
// search: a component, one story of it (an example of it in one state, or of one of its
// parts), its variants as the stylebook generates them, a pattern, a section of the typography
// page, a palette or a color token, a step of another scale of the theme, an icon, a page of
// the project's own
export const KIND_ICONS = {
  component: ComponentIcon,
  story: BookmarkIcon,
  variants: LayoutGridIcon,
  pattern: LayoutTemplateIcon,
  type: TypeIcon,
  color: PaletteIcon,
  token: SlidersHorizontalIcon,
  icon: ShapesIcon,
  page: FileIcon,
};

export type Kind = keyof typeof KIND_ICONS;
