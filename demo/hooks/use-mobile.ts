import { useSyncExternalStore } from 'react';

// the stock sidebar's hook, which the shadcn CLI writes beside it: true below the md breakpoint,
// where the sidebar opens as a sheet. The CLI's copy sets state in an effect, which the lint rules
// out, so this one reads the media query as an external store. On the server it is false
const QUERY = '(max-width: 767px)';

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}
