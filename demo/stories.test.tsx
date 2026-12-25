// every stories file of the demo: each story renders. A project's own test is this file with
// its own paths, and with the mocks its components need
import '@testing-library/jest-dom/vitest';
import path from 'node:path';
import { render } from '@testing-library/react';
import { check } from '@aoxborrow/showcase/checks';
import { readStories, type StoriesModule } from '@aoxborrow/showcase/csf';

// what jsdom leaves out and Base UI and the components reach for
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Observer);
  vi.stubGlobal('IntersectionObserver', Observer);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  Element.prototype.scrollIntoView ??= () => {};
});

const modules = import.meta.glob<StoriesModule>('./components/**/*.stories.tsx', { eager: true });
const files = Object.entries(modules).map(([file, module]) => ({
  file: file.replace(/^\.\//, ''),
  stories: readStories(module),
}));

describe('the demo', () => {
  test('has stories', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  test('keeps the rules: no orphans, a stories file for every stock component', async () => {
    expect(await check(path.resolve(import.meta.dirname))).toEqual([]);
  });

  describe.each(files)('$file', ({ stories }) => {
    test.each(stories.stories)('renders $name', ({ Component }) => {
      const { container } = render(<Component />);
      expect(container).toBeInTheDocument();
    });
  });
});
