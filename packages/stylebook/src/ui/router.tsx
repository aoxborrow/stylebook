import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type Ref,
} from 'react';

// where the stylebook is and how it moves. Its pages are paths under a base ('/stylebook', or
// nothing when it has a site of its own): '/', '/components/<category>', '/patterns',
// '/typography', '/icons', '/colors/<page>', '/theme'. A site's router can drive it (pathname and
// navigate, from the site), and with none it drives itself with the browser's history
export interface Router {
  // the stylebook's own path, without the base: '/components/layout'
  path: string;
  base: string;
  // goes to an address, base and all
  navigate: (href: string) => void;
}

const RouterContext = createContext<Router>({ path: '/', base: '', navigate: () => {} });

export const useRouter = () => useContext(RouterContext);
export const RouterProvider = RouterContext.Provider;

const trimSlash = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

// a pathname as the stylebook's own path: '/stylebook/patterns' under '/stylebook' is '/patterns'
export function relativePath(pathname: string, base: string) {
  const path = trimSlash(pathname);
  if (base && (path === base || path.startsWith(`${base}/`))) return path.slice(base.length) || '/';
  return path || '/';
}

const LOCATION_CHANGE = 'stylebook:location';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(LOCATION_CHANGE, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(LOCATION_CHANGE, onChange);
  };
}

// the stylebook's own router, for a page that has no other: the browser's history, with the
// page scrolled to the top of a new page or to the place an address names
export function useHistoryRouter(base: string): Router {
  const pathname = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => base || '/'
  );
  const navigate = useCallback((href: string) => {
    const from = window.location.pathname;
    window.history.pushState(null, '', href);
    window.dispatchEvent(new Event(LOCATION_CHANGE));
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) {
      document.getElementById(id)?.scrollIntoView();
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else if (window.location.pathname !== from) window.scrollTo(0, 0);
  }, []);
  return useMemo(
    () => ({ path: relativePath(pathname, base), base, navigate }),
    [pathname, base, navigate]
  );
}

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

// a link to a page of the stylebook, by its own path ('/patterns#bento'). It is a real <a>, so
// it opens in a new tab and copies as any link does, and a plain click goes through the router
export function Link({
  to,
  onClick,
  ...props
}: { to: string; ref?: Ref<HTMLAnchorElement> } & Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href'
>) {
  const { base, navigate } = useRouter();
  const href = `${base}${to === '/' && base ? '' : to}` || '/';
  return (
    <a
      {...props}
      href={href}
      onClick={event => {
        onClick?.(event);
        if (event.defaultPrevented || !isPlainClick(event)) return;
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}
