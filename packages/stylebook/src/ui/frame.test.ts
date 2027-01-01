import { followedHeight, frameHeight, overAtRest } from './frame.ts';

// jsdom lays nothing out, so each element is told where it is
function put(element: HTMLElement, top: number, height: number, content = height) {
  const box = { top, bottom: top + height, height, width: 200, left: 0, right: 200 } as DOMRect;
  element.getBoundingClientRect = () => box;
  element.getClientRects = () => [box] as unknown as DOMRectList;
  Object.defineProperties(element, {
    scrollHeight: { value: content, configurable: true },
    clientHeight: { value: height, configurable: true },
    offsetHeight: { value: height, configurable: true },
  });
}

function over(position: 'fixed' | 'absolute', top: number, height: number, content?: number) {
  const element = document.createElement('div');
  element.style.position = position;
  put(element, top, height, content);
  document.body.append(element);
  return element;
}

const BODY = 40;
const none = new Set<Element>();

describe("a story's frame", () => {
  beforeEach(() => {
    window.innerHeight = BODY;
  });
  afterEach(() => document.body.replaceChildren());

  test('is as tall as the body with nothing over it', () => {
    expect(frameHeight(document, none, BODY)).toBe(BODY);
  });

  test('has room under the story for a menu that was squeezed into it', () => {
    over('absolute', 8, 8, 209);
    expect(frameHeight(document, none, BODY)).toBe(BODY + 209 + 16);
  });

  test('gives a long list room to scroll in, and not its whole length', () => {
    over('absolute', 8, 8, 3000);
    expect(frameHeight(document, none, BODY)).toBe(BODY + 400 + 16);
  });

  test('is a set height under what covers the page, as a backdrop does', () => {
    over('fixed', 0, BODY);
    expect(frameHeight(document, none, BODY)).toBe(400);
    window.innerHeight = 400;
  });

  test('has no more room for what opens in a box that hides what goes past it', () => {
    const panel = over('absolute', 20, 300);
    const bar = document.createElement('div');
    const phone = document.createElement('div');
    phone.append(bar);
    document.body.append(phone);
    bar.append(panel);
    // jsdom has no offsetParent
    Object.defineProperty(panel, 'offsetParent', { value: bar });
    put(bar, 0, 20);
    expect(frameHeight(document, none, 320)).toBe(320 + 300 + 16);
    // one that hides what goes past its sides still shows what goes below it
    phone.style.overflowX = 'clip';
    phone.style.overflowY = 'visible';
    expect(frameHeight(document, none, 320)).toBe(320 + 300 + 16);
    phone.style.overflowY = 'hidden';
    expect(frameHeight(document, none, 320)).toBe(320);
  });

  test('leaves out what is hidden', () => {
    over('fixed', 0, BODY).style.visibility = 'hidden';
    expect(frameHeight(document, none, BODY)).toBe(BODY);
  });

  test('is not changed by what was over the story from the start', () => {
    over('absolute', 24, 10);
    const pinned = over('fixed', 24, 0);
    const atRest = overAtRest(document);
    expect(frameHeight(document, atRest, BODY)).toBe(BODY);
    // the empty box toasts come into counts once one is in it
    expect(atRest.has(pinned)).toBe(false);
    put(pinned, 20, 76);
    window.innerHeight = 200;
    expect(frameHeight(document, atRest, BODY)).toBe(BODY + 76 + 16);
  });
});

// the frame is made as tall as it is told and what is open answers, until nothing changes
describe('what is open and sized by the frame', () => {
  afterEach(() => document.body.replaceChildren());
  const settle = (position: 'fixed' | 'absolute', heightIn: (frame: number) => number) => {
    document.body.replaceChildren();
    window.innerHeight = BODY;
    const seen = new WeakMap<Element, number>();
    const element = over(position, 0, heightIn(BODY));
    const heights: number[] = [];
    for (let round = 0; round < 30; round++) {
      put(element, 0, heightIn(window.innerHeight));
      window.innerHeight = frameHeight(document, none, BODY, seen);
      heights.push(window.innerHeight);
    }
    return heights;
  };

  test('stops growing, covering the page or short of its edges', () => {
    for (const position of ['fixed', 'absolute'] as const) {
      for (const edge of [0, 32]) {
        const heights = settle(position, frame => frame - edge);
        expect(new Set(heights.slice(20)).size).toBe(1);
        expect(heights[29]).toBeLessThanOrEqual(BODY + 400 + 16);
      }
    }
  });

  test('has all of its height where that is its own', () => {
    expect(settle('absolute', () => 600).slice(1)).toEqual(Array(29).fill(BODY + 600 + 16));
  });
});

describe('the height that follows the frame', () => {
  // the frame is made as tall as it is told, and the body answers, until nothing changes
  const settle = (bodyIn: (frame: number) => number, extra: (round: number) => number) => {
    const own = followedHeight(() => true);
    const heights: number[] = [];
    let frame = 0;
    for (let round = 0; round < 12; round++) {
      frame = own(bodyIn(frame), frame) + extra(round);
      heights.push(frame);
    }
    return heights;
  };

  test('stops for a story as tall as its window, with a menu opened and closed', () => {
    const heights = settle(
      frame => Math.max(32, frame) + 8,
      round => (round >= 5 && round < 9 ? 80 : 0)
    );
    const rest = heights[4];
    expect(heights.slice(2, 5)).toEqual([rest, rest, rest]);
    expect(heights.slice(5, 9)).toEqual([rest + 80, rest + 80, rest + 80, rest + 80]);
    expect(heights.slice(9)).toEqual([rest, rest, rest]);
  });

  test("is the body's own where the story changes size itself", () => {
    const own = followedHeight(() => false);
    own(40, 0);
    expect(own(40, 40)).toBe(40);
    expect(own(120, 40)).toBe(120);
    expect(own(120, 120)).toBe(120);
    expect(own(40, 120)).toBe(40);
  });

  test('is not taken from a story that opens at an even pace, a step ahead of its frame', () => {
    const own = followedHeight(() => false);
    let frame = 40;
    for (const body of [40, 50, 60, 70, 80, 80]) frame = own(body, frame);
    expect(frame).toBe(80);
  });
});
