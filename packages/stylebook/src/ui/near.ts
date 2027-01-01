// which frames are loaded, and when. A page can have a hundred stories in frames of their own,
// and all of them share the browser's one main thread: loaded together they finish together, and
// none is seen until the last is done. So a frame is loaded as its place comes near the window, a
// few at a time, the nearest first, and each shows as it is ready.
// Each also holds a connection to the dev server, to reload by, and a browser allows 255 over
// all of its tabs. So only so many stay loaded, and the farthest are the first to go

// how far outside the window a place is near it
const AHEAD = 600;
const AT_ONCE = 2;
// how long one may take before the next is let in beside it
const PATIENCE = 5000;
// how many stay loaded, past the ones that are near
const KEPT = 30;

export interface Frame {
  place: Element;
  load: () => void;
  unload: () => void;
  // whether the reader is using it, and may have typed something in it
  isUsed: () => boolean;
}

const watched = new Map<Element, Frame>();
const near = new Set<Frame>();
const waiting = new Set<Frame>();
const loading = new Map<Frame, ReturnType<typeof setTimeout>>();
const shown = new Set<Frame>();

// how far a place is from being in the window, and where in it, the top first
function distance({ place }: Frame): number {
  const { top, bottom } = place.getBoundingClientRect();
  if (bottom < 0) return window.innerHeight - bottom;
  return top;
}

const nearestFirst = (frames: Iterable<Frame>) =>
  [...frames].sort((a, b) => distance(a) - distance(b));

function next() {
  while (loading.size < AT_ONCE && waiting.size > 0) {
    const [nearest] = nearestFirst(waiting);
    waiting.delete(nearest);
    loading.set(
      nearest,
      setTimeout(() => finish(nearest), PATIENCE)
    );
    shown.add(nearest);
    nearest.load();
  }
  if (shown.size <= KEPT) return;
  const idle = [...shown].filter(
    frame => !near.has(frame) && !loading.has(frame) && !frame.isUsed()
  );
  for (const frame of nearestFirst(idle)
    .reverse()
    .slice(0, shown.size - KEPT)) {
    shown.delete(frame);
    frame.unload();
  }
}

function finish(frame: Frame) {
  clearTimeout(loading.get(frame));
  if (loading.delete(frame)) next();
}

let watcher: IntersectionObserver | undefined;

// one observer for every place, which is told of all that have come near together. With one
// each, the first to be told would take the turns of what is in the window
const watch = () =>
  (watcher ??= new IntersectionObserver(
    changes => {
      for (const { target, isIntersecting } of changes) {
        const frame = watched.get(target);
        if (!frame) continue;
        if (isIntersecting) {
          near.add(frame);
          if (!shown.has(frame)) waiting.add(frame);
        } else {
          near.delete(frame);
          // a place scrolled past before its turn waits until it is near again
          waiting.delete(frame);
        }
      }
      next();
    },
    { rootMargin: `${String(AHEAD)}px 0px` }
  ));

// has a frame loaded once its place is near and its turn has come, and unloaded when it is far
// and others need the room. loaded is called when the loading is over, and lets the next one in.
// gone is called when the place is no more
export function whenNear(frame: Frame): { loaded: () => void; gone: () => void } {
  watched.set(frame.place, frame);
  watch().observe(frame.place);
  return {
    loaded: () => finish(frame),
    gone: () => {
      if (watched.get(frame.place) === frame) {
        watched.delete(frame.place);
        watcher?.unobserve(frame.place);
      }
      for (const set of [near, waiting, shown]) set.delete(frame);
      finish(frame);
    },
  };
}
