// which frames load, and when. A page can have a hundred stories in frames of their own, and all
// of them share the browser's one main thread: loaded together they finish together, and none is
// seen until the last is done. So a frame is loaded as its place comes near the window, a few at
// a time, the nearest first, and each shows as it is ready

// how far outside the window a place is near it
const AHEAD = 600;
const AT_ONCE = 2;
// how long one may take before the next is let in beside it
const PATIENCE = 5000;

interface Waiting {
  place: Element;
  load: () => void;
}

const waiting = new Set<Waiting>();
const loading = new Set<Waiting>();

// how far a place is from being in the window, and where in it, the top first
function distance({ place }: Waiting): number {
  const { top, bottom } = place.getBoundingClientRect();
  if (bottom < 0) return window.innerHeight - bottom;
  return top;
}

function next() {
  while (loading.size < AT_ONCE && waiting.size > 0) {
    const [nearest] = [...waiting].sort((a, b) => distance(a) - distance(b));
    waiting.delete(nearest);
    loading.add(nearest);
    nearest.load();
    setTimeout(() => leave(nearest), PATIENCE);
  }
}

function leave(entry: Waiting) {
  waiting.delete(entry);
  if (loading.delete(entry)) next();
}

// calls load once the place is near and its turn has come. What it gives back is called when the
// loading is over, or the place is gone, and lets the next one in
export function whenNear(place: Element, load: () => void): () => void {
  const entry = {
    place,
    load: () => {
      observer.disconnect();
      load();
    },
  };
  // a place scrolled past before its turn waits until it is near again
  const observer = new IntersectionObserver(
    entries => {
      if (entries.at(-1)?.isIntersecting) waiting.add(entry);
      else waiting.delete(entry);
      next();
    },
    { rootMargin: `${String(AHEAD)}px 0px` }
  );
  observer.observe(place);
  return () => {
    observer.disconnect();
    leave(entry);
  };
}
