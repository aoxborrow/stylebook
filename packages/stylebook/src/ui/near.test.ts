import { whenNear } from './near.ts';

// jsdom has no IntersectionObserver: this one is told what is near
let tell: (changes: { target: Element; isIntersecting: boolean }[]) => void;
vi.stubGlobal(
  'IntersectionObserver',
  class {
    constructor(callback: typeof tell) {
      tell = callback;
    }
    observe() {
      /* told by the tests */
    }
    unobserve() {
      /* nothing is watched */
    }
  }
);

describe('what loads as it comes near', () => {
  const loaded: string[] = [];
  const places = new Map<string, Element>();
  const done = new Map<string, () => void>();
  const put = (name: string, top: number) => {
    const place = document.createElement('div');
    place.getBoundingClientRect = () => ({ top, bottom: top + 40, height: 40 }) as DOMRect;
    places.set(name, place);
    done.set(
      name,
      whenNear(place, () => loaded.push(name))
    );
  };
  const near = (names: string[], isIntersecting = true) =>
    tell(names.map(name => ({ target: places.get(name)!, isIntersecting })));

  beforeEach(() => {
    vi.useFakeTimers();
    loaded.length = 0;
    places.clear();
    done.clear();
  });
  afterEach(() => {
    for (const leave of done.values()) leave();
    vi.useRealTimers();
  });

  test('waits until it is near, two at a time', () => {
    put('a', 0);
    put('b', 100);
    put('c', 200);
    expect(loaded).toEqual([]);
    near(['a', 'b', 'c']);
    expect(loaded).toEqual(['a', 'b']);
    done.get('a')?.();
    expect(loaded).toEqual(['a', 'b', 'c']);
  });

  test('takes the nearest first: in the window from the top, then below it, then above', () => {
    // in the order of the page, as an observer tells of them where a link opens the middle of it
    put('far above', -500);
    put('above', -400);
    put('first', 0);
    put('second', 300);
    put('below', window.innerHeight + 50);
    near(['far above', 'above', 'first', 'second', 'below']);
    expect(loaded).toEqual(['first', 'second']);
    for (const name of ['first', 'second', 'below']) done.get(name)?.();
    expect(loaded).toEqual(['first', 'second', 'below', 'above', 'far above']);
  });

  test('leaves out what was scrolled past before its turn, until it is near again', () => {
    put('a', 0);
    put('b', 50);
    put('passed', 100);
    near(['a', 'b', 'passed']);
    near(['passed'], false);
    done.get('a')?.();
    expect(loaded).toEqual(['a', 'b']);
    near(['passed']);
    expect(loaded).toEqual(['a', 'b', 'passed']);
  });

  test('is not held up for good by what never finishes', () => {
    put('a', 0);
    put('b', 50);
    put('c', 100);
    near(['a', 'b', 'c']);
    expect(loaded).toEqual(['a', 'b']);
    vi.advanceTimersByTime(5000);
    expect(loaded).toEqual(['a', 'b', 'c']);
  });
});
