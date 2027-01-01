// the height a story's frame needs to show all of the page in it. A story at rest is as tall as
// its body. One with something open (a dialog, a menu) has an element laid over the page, which
// adds nothing to the body's height, so the frame would cut it off. And what opens a menu fits
// it to the room there is, so in a frame as short as a button it is squeezed to nothing and
// never says what it would take

// what is left around something open
const GAP = 16;
// the height given to what can't say its own: something that covers the whole page (a backdrop,
// a sheet) is as tall as the page is, and a long list scrolls in whatever it gets
const ROOM = 400;

// an element laid over the page, where it is drawn: not one that is hidden, or there for a
// screen reader alone
function isOver(element: Element, view: Window): boolean {
  const { position, visibility, clipPath } = view.getComputedStyle(element);
  return (
    (position === 'fixed' || position === 'absolute') &&
    visibility !== 'hidden' &&
    // Tailwind's sr-only
    clipPath !== 'inset(50%)' &&
    element.getClientRects().length > 0 &&
    element.getBoundingClientRect().width > 1
  );
}

// what is laid over a story before anything is opened: a badge on an avatar, a carousel's arrows.
// A box with nothing in it yet, where toasts will be, is not
export const overAtRest = (page: Document): Set<Element> =>
  new Set(
    [...page.body.querySelectorAll('*')].filter(
      element =>
        page.defaultView !== null &&
        isOver(element, page.defaultView) &&
        element.getBoundingClientRect().height > 1
    )
  );

// one element laid over another to decorate it lies within it. What opens goes past it
function isWithin(element: HTMLElement, box: DOMRect): boolean {
  const around = element.offsetParent;
  if (!around || around === element.ownerDocument.body) return false;
  const outer = around.getBoundingClientRect();
  return box.top >= outer.top && box.bottom <= outer.bottom;
}

// one inside a box of the story's that hides what goes past its foot is seen in that box alone, which
// the body's height has already: the panel of a menu drawn in a picture of a phone
function isClipped(element: HTMLElement, view: Window): boolean {
  const { body } = element.ownerDocument;
  let around = element.offsetParent;
  while (around && around !== body) {
    if (/hidden|clip|auto|scroll/.test(view.getComputedStyle(around).overflowY)) return true;
    around = around.parentElement;
  }
  return false;
}

// the height an element would take with nothing in it cut short
function wanted(element: Element, height: number): number {
  const cut = [element, ...element.querySelectorAll('*')].map(
    inner => inner.scrollHeight - inner.clientHeight
  );
  const full = height + Math.max(0, ...cut);
  return Math.max(height, Math.min(full, ROOM));
}

// body is the height of the page's body, without what of it only follows the frame. seen keeps
// the height each open element had when it was first measured, from one call to the next: one
// taller than the frame then has a height of its own, and is given all of it. Any other may be
// sized by the frame (inset-0, or a part of 100svh), and would grow with it without end
export function frameHeight(
  page: Document,
  atRest: Set<Element>,
  body: number,
  seen = new WeakMap<Element, number>()
): number {
  const view = page.defaultView;
  let height = body;
  if (!view) return Math.ceil(height);
  for (const element of page.body.querySelectorAll<HTMLElement>('*')) {
    if (!isOver(element, view)) continue;
    const box = element.getBoundingClientRect();
    const fixed = view.getComputedStyle(element).position === 'fixed';
    if (fixed && box.height > 1 && box.height >= view.innerHeight) {
      height = Math.max(height, ROOM, element.scrollHeight);
    } else if (atRest.has(element)) {
      // one fixed to the page's end moves as the frame does, so only its own height counts
      height = Math.max(height, fixed ? box.height : box.bottom);
    } else if (!isWithin(element, box) && !isClipped(element, view)) {
      // under the story, where there is room for it whatever it was opened from
      if (!seen.has(element)) {
        // offsetHeight leaves out the scale of an opening animation
        seen.set(element, element.offsetHeight > view.innerHeight ? element.offsetHeight : 0);
      }
      const most = Math.max(ROOM, seen.get(element) ?? 0);
      const own = Math.min(wanted(element, box.height), most);
      if (own > 1) height = Math.max(height, body + own + GAP);
    }
  }
  return Math.ceil(height);
}

// the body's height, each time it is asked for, without what of it only follows the frame. A
// story as tall as its window (100svh) grows as the frame does, and a frame that grew with it
// again would never stop: where the body has changed by just what the frame has, that much of it
// is the frame's own doing. An accordion opening at an even pace looks the same, a step behind,
// so follows is asked whether the body does go by the frame
export function followedHeight(follows: () => boolean) {
  let last = { body: 0, frame: 0 };
  let following = 0;
  return (body: number, frame: number) => {
    const grown = frame - last.frame;
    const alike = last.frame > 0 && grown !== 0 && Math.abs(body - last.body - grown) < 1;
    if (alike && follows()) {
      following = Math.max(0, following + grown);
    }
    last = { body, frame };
    return body - following;
  };
}

// whether a page's body grows with its frame, seen by making the frame taller for a moment
// (nothing is drawn in between)
function followsFrame(page: Document): boolean {
  const frame = page.defaultView?.frameElement as HTMLElement | null | undefined;
  if (!frame) return false;
  const height = () => page.body.getBoundingClientRect().height;
  const before = height();
  const own = frame.style.height;
  frame.style.height = `${String(frame.offsetHeight + 32)}px`;
  const after = height();
  frame.style.height = own;
  return after > before;
}

// tells the height the page needs, now and each time it may have changed: when the body does, or
// when something opens or closes over it, at the start and at the end of its animation
export function watchFrame(page: Document, tell: (height: number) => void): () => void {
  const view = page.defaultView;
  if (!view) return () => undefined;
  const atRest = overAtRest(page);
  const own = followedHeight(() => followsFrame(page));
  const seen = new WeakMap<Element, number>();
  const measure = () => {
    const body = own(page.body.getBoundingClientRect().height, view.innerHeight);
    tell(frameHeight(page, atRest, body, seen));
  };
  let asked = 0;
  // by the stylebook's own page: a browser draws no frames of one that is out of sight, and a
  // story is measured before it is scrolled to
  const ask = () => {
    window.cancelAnimationFrame(asked);
    asked = window.requestAnimationFrame(measure);
  };
  const size = new ResizeObserver(ask);
  size.observe(page.body);
  const changes = new MutationObserver(ask);
  changes.observe(page.body, { subtree: true, childList: true, attributes: true });
  // a picture that has loaded changes the height too, and so does a font
  const ends = ['transitionend', 'animationend', 'toggle', 'load'];
  for (const end of ends) page.addEventListener(end, ask, true);
  view.addEventListener('resize', ask);
  // jsdom has no fonts
  (page.fonts as FontFaceSet | undefined)?.ready.then(ask, ask);
  measure();
  return () => {
    window.cancelAnimationFrame(asked);
    size.disconnect();
    changes.disconnect();
    for (const end of ends) page.removeEventListener(end, ask, true);
    view.removeEventListener('resize', ask);
  };
}
