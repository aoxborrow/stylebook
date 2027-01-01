import { renderHook } from '@testing-library/react';
import { useScrollToHash } from './context.ts';

describe('the place an address names', () => {
  test('is gone to as the page opens, and again once what is above it has loaded', () => {
    const place = document.createElement('div');
    place.id = 'overlays-dialog';
    const went = vi.fn();
    place.scrollIntoView = went;
    document.body.append(place);
    window.history.replaceState(null, '', '#overlays-dialog');
    const { rerender } = renderHook(({ ready }) => useScrollToHash(ready), {
      initialProps: { ready: false },
    });
    expect(went).toHaveBeenCalledTimes(1);
    rerender({ ready: true });
    expect(went).toHaveBeenCalledTimes(2);
    window.history.replaceState(null, '', window.location.pathname);
    place.remove();
  });
});
