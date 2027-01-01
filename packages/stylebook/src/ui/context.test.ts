import { renderHook } from '@testing-library/react';
import { useScrollToHash } from './context.ts';

// jsdom has no ResizeObserver, and lays nothing out: the page's height and its place are told
let resized = () => {};
describe('the place an address names', () => {
  const went = vi.fn();
  const page = (top: number, height: number) => {
    window.scrollY = top;
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: height,
      configurable: true,
    });
  };
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe() {}
        disconnect() {}
      }
    );
    const place = document.createElement('div');
    place.id = 'overlays-dialog';
    went.mockReset();
    place.scrollIntoView = went;
    document.body.replaceChildren(place);
    window.history.replaceState(null, '', '#overlays-dialog');
    page(0, 1000);
  });
  afterEach(() => window.history.replaceState(null, '', window.location.pathname));

  test('is gone to as the page opens, and again once what is above it has loaded', () => {
    const { rerender } = renderHook(({ ready }) => useScrollToHash(ready), {
      initialProps: { ready: false },
    });
    expect(went).toHaveBeenCalledTimes(1);
    rerender({ ready: true });
    expect(went).toHaveBeenCalledTimes(2);
  });

  test('is kept to while stories load, until the reader scrolls', () => {
    renderHook(() => useScrollToHash(true));
    went.mockClear();
    // a story loads: the page grows, and moves with it
    page(200, 1400);
    window.dispatchEvent(new Event('scroll'));
    resized();
    expect(went).toHaveBeenCalledTimes(1);
    // the reader scrolls up as another loads
    page(150, 1600);
    window.dispatchEvent(new Event('scroll'));
    resized();
    expect(went).toHaveBeenCalledTimes(1);
    // a link on the page to a place on it
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(went).toHaveBeenCalledTimes(2);
  });

  test('is let go of where the reader uses a story, which grows as its menu opens', () => {
    renderHook(() => useScrollToHash(true));
    went.mockClear();
    const frame = document.createElement('iframe');
    document.body.append(frame);
    frame.focus();
    expect(document.activeElement).toBe(frame);
    resized();
    expect(went).not.toHaveBeenCalled();
  });
});
