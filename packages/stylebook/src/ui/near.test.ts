import { whenNear } from './near.ts';

// jsdom has no IntersectionObserver: this one is told what is near
let observers: { place: Element; tell: (near: boolean) => void }[] = [];
class Observer {
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }
  observe(place: Element) {
    observers.push({
      place,
      tell: isIntersecting =>
        this.callback(
          [{ isIntersecting } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver
        ),
    });
  }
  disconnect() {
    /* nothing is watched */
  }
}

describe('what loads as it comes near', () => {
  const loaded: string[] = [];
  const done = new Map<string, () => void>();
  const put = (name: string, top: number) => {
    const place = document.createElement('div');
    place.getBoundingClientRect = () => ({ top, bottom: top + 40, height: 40 }) as DOMRect;
    const leave = whenNear(place, () => loaded.push(name));
    done.set(name, leave);
    return observers.find(observer => observer.place === place)!.tell;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', Observer);
    observers = [];
    loaded.length = 0;
    done.clear();
  });
  afterEach(() => {
    for (const leave of done.values()) leave();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  test('waits until it is near, two at a time', () => {
    const tell = ['a', 'b', 'c'].map((name, index) => put(name, index * 100));
    expect(loaded).toEqual([]);
    for (const near of tell) near(true);
    expect(loaded).toEqual(['a', 'b']);
    done.get('a')?.();
    expect(loaded).toEqual(['a', 'b', 'c']);
  });

  test('takes the nearest first: in the window from the top, then below it, then above', () => {
    const [x, y, above, below, inside] = [
      put('x', 0),
      put('y', 0),
      put('above', -400),
      put('below', window.innerHeight + 50),
      put('inside', 300),
    ];
    for (const near of [x, y, above, below, inside]) near(true);
    for (const name of ['x', 'y', 'inside', 'below']) done.get(name)?.();
    expect(loaded).toEqual(['x', 'y', 'inside', 'below', 'above']);
  });

  test('leaves out what was scrolled past before its turn, until it is near again', () => {
    const [x, y, passed] = [put('x', 0), put('y', 0), put('passed', 100)];
    for (const near of [x, y, passed]) near(true);
    passed(false);
    done.get('x')?.();
    expect(loaded).toEqual(['x', 'y']);
    passed(true);
    expect(loaded).toEqual(['x', 'y', 'passed']);
  });

  test('is not held up for good by what never finishes', () => {
    for (const near of [put('x', 0), put('y', 0), put('z', 0)]) near(true);
    expect(loaded).toEqual(['x', 'y']);
    vi.advanceTimersByTime(5000);
    expect(loaded).toEqual(['x', 'y', 'z']);
  });
});
