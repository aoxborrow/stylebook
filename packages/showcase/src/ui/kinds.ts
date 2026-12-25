import {
  BookmarkIcon,
  ComponentIcon,
  LayoutGridIcon,
  LayoutTemplateIcon,
  PaletteIcon,
  ShapesIcon,
  TypeIcon,
} from './icons.tsx';

// what a thing in the showcase is, by the icon beside its name, on the pages and in the
// search: a component, one story of it (an example of it in one state, or of one of its
// parts), its variants as the showcase generates them, a pattern, a section of the typography
// page, a palette or a color token, an icon
export const KIND_ICONS = {
  component: ComponentIcon,
  story: BookmarkIcon,
  variants: LayoutGridIcon,
  pattern: LayoutTemplateIcon,
  type: TypeIcon,
  color: PaletteIcon,
  icon: ShapesIcon,
};

export type Kind = keyof typeof KIND_ICONS;
