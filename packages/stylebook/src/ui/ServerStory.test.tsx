import { act, render, screen } from '@testing-library/react';
import type { Manifest } from '../manifest.ts';
import { StylebookProvider } from './context.ts';
import { ServerStory } from './ServerStory.tsx';

const manifest = {} as Manifest;
const loaders = {
  stories: () => Promise.reject(new Error('not used')),
  pattern: () => Promise.reject(new Error('not used')),
};

const story = (
  <ServerStory
    id="feedback-callout--note"
    name="Note"
    file="src/components/Callout.stories.ts"
    exportName="Note"
    source="src/components/Callout.stories.ts:15"
  />
);

// what jsdom has none of: told by the test that the story has come near the window
let comeNear = () => {};
vi.stubGlobal(
  'IntersectionObserver',
  class {
    callback: (changes: { target: Element; isIntersecting: boolean }[]) => void;
    constructor(callback: (changes: { target: Element; isIntersecting: boolean }[]) => void) {
      this.callback = callback;
    }
    observe(target: Element) {
      comeNear = () => this.callback([{ target, isIntersecting: true }]);
    }
    unobserve() {}
  }
);

describe('ServerStory', () => {
  test("is a frame of the server's page for the story, in the page's theme", () => {
    document.documentElement.classList.add('dark');
    render(
      <StylebookProvider value={{ manifest, loaders, storyPage: '/_stylebook/story' }}>
        {story}
      </StylebookProvider>
    );
    // not before it is near
    expect(screen.queryByTitle('Note')).toBeNull();
    act(() => comeNear());
    const frame = screen.getByTitle('Note');
    expect(frame.tagName).toBe('IFRAME');
    const address = new URL(frame.getAttribute('src') ?? '', 'http://site.test');
    expect(address.pathname).toBe('/_stylebook/story');
    expect(Object.fromEntries(address.searchParams)).toEqual({
      file: 'src/components/Callout.stories.ts',
      story: 'Note',
      theme: 'dark',
    });
    document.documentElement.classList.remove('dark');
  });

  test('says where it can be seen, where no server draws it', () => {
    render(<StylebookProvider value={{ manifest, loaders }}>{story}</StylebookProvider>);
    expect(screen.queryByTitle('Note')).toBeNull();
    expect(screen.getByText(/astro dev/)).toBeInTheDocument();
  });
});
