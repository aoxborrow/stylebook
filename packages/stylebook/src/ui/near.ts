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

const watched = new Map<Element, Waiting>();
let watcher: IntersectionObserver | undefined;

// one observer for every place, which is told of all that have come near together. With one
// each, the first to be told would take the turns of what is in the window
const watch = () =>
  (watcher ??= new IntersectionObserver(
    changes => {
      for (const { target, isIntersecting } of changes) {
        const entry = watched.get(target);
        if (!entry) continue;
        // a place scrolled past before its turn waits until it is near again
        if (isIntersecting) waiting.add(entry);
        else waiting.delete(entry);
      }
      next();
    },
    { rootMargin: `${String(AHEAD)}px 0px` }
  ));

function unwatch(place: Element) {
  watched.delete(place);
  watcher?.unobserve(place);
}

// calls load once the place is near and its turn has come. What it gives back is called when the
// loading is over, or the place is gone, and lets the next one in
export function whenNear(place: Element, load: () => void): () => void {
  const entry = {
    place,
    load: () => {
      unwatch(place);
      load();
    },
  };
  watched.set(place, entry);
  watch().observe(place);
  return () => {
    if (watched.get(place) === entry) unwatch(place);
    leave(entry);
  };
}
