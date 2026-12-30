// the stories the package ships for shadcn's stock components, on the demo's components: each
// story renders. The demo has no stories of its own, so these are the ones its stylebook shows.
// A project's own test is this file with its own stories' paths, and with the mocks its
// components need
import '@testing-library/jest-dom/vitest';
import path from 'node:path';
import { render } from '@testing-library/react';
import { check } from '@aoxborrow/stylebook/checks';
import { scan } from '@aoxborrow/stylebook/scan';
import { readStories, type StoriesModule } from '@aoxborrow/stylebook/csf';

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
  if (!('scrollIntoView' in Element.prototype)) {
    Object.assign(Element.prototype, { scrollIntoView: () => {} });
  }
});

const modules = import.meta.glob<StoriesModule>(
  '../packages/stylebook/stories/base/*.stories.tsx',
  {
    eager: true,
  }
);
const files = Object.entries(modules).map(([file, module]) => ({
  file: file.replace(/^.*\/stories\//, 'stories/'),
  stories: readStories(module),
}));

describe('the demo', () => {
  test('is shown with the stories the package ships: one file for each of its components', async () => {
    const components = (await scan(path.resolve(import.meta.dirname))).categories.flatMap(
      category => category.components
    );
    expect(components).toHaveLength(files.length);
    expect(components.every(component => component.stock)).toBe(true);
  });

  test('keeps the rules: no orphans, stories for every stock component', async () => {
    expect(await check(path.resolve(import.meta.dirname))).toEqual([]);
  });

  describe.each(files)('$file', ({ stories }) => {
    test.each(stories.stories)('renders $name', ({ Component }) => {
      const { container } = render(<Component />);
      expect(container).toBeInTheDocument();
    });
  });
});
