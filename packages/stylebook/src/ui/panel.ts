// whether the stylebook's side panel is open, kept in localStorage and mirrored on <html> as
// data-stylebook-nav="open", which the frame's classes read. An attribute and not state, so the
// page is laid out for the panel before it is first painted, with nothing to wait for: a jump
// link opened in a new tab lands where it points, and the largest page needs no second layout
// once its scripts have run
export const PANEL_STORAGE_KEY = 'stylebook-nav-open';

export function setPanelOpen(open: boolean) {
  if (open) document.documentElement.dataset.stylebookNav = 'open';
  else delete document.documentElement.dataset.stylebookNav;
}

// the lists someone opened or closed in the panel, for as long as the page lives. A site's
// router may mount the stylebook again for each of its pages (Next.js does, for a page under a
// catch-all route), and the panel a moment ago is what they expect to find. It is kept here and
// not in storage, so the first render after a full load is the one the server drew
let lists: ReadonlyMap<string, boolean> = new Map();
export const rememberedLists = () => lists;
export function rememberLists(opened: ReadonlyMap<string, boolean>) {
  lists = opened;
}

// the theme the panel's switch last set, kept the same way. The theme itself is the site's: a
// dark or a light class on <html>, which is what shadcn's themes and Tailwind's dark variant
// read
export const THEME_STORAGE_KEY = 'stylebook-theme';

export type Theme = 'light' | 'dark';

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
  root.style.colorScheme = theme;
}

export const currentTheme = (): Theme =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

// to run inline at the top of the page, before anything is painted: opens the panel if it was
// left open, and sets the theme the switch last set, or else the one given
export const restoreScript = (theme?: Theme) =>
  `try{var d=document.documentElement,s=localStorage;if(s.getItem('${PANEL_STORAGE_KEY}')==='true')d.dataset.stylebookNav='open';var t=s.getItem('${THEME_STORAGE_KEY}')${theme ? `||'${theme}'` : ''};if(t==='dark'||t==='light'){d.classList.toggle('dark',t==='dark');d.classList.toggle('light',t==='light');d.style.colorScheme=t}}catch(e){}`;
