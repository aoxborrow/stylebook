import { render, screen } from '@testing-library/react';
import {
  isHidden,
  readStories,
  storyId,
  storyNameFromExport,
  type Decorator,
  type StoriesModule,
} from './csf.tsx';

describe('storyNameFromExport', () => {
  test('reads an export name the way Storybook does', () => {
    expect(storyNameFromExport('Default')).toBe('Default');
    expect(storyNameFromExport('AllVariants')).toBe('All Variants');
    expect(storyNameFromExport('WithIcon')).toBe('With Icon');
    expect(storyNameFromExport('SSLGrade')).toBe('SSL Grade');
  });
});

describe('storyId', () => {
  test('matches the id in the index Storybook builds', () => {
    expect(storyId('Layout/AccountCard', 'WithAction')).toBe('layout-accountcard--with-action');
    expect(storyId('Navigation/ResultsLink', 'NotALink')).toBe(
      'navigation-resultslink--not-a-link'
    );
    expect(storyId('Data display/ServerValue', 'Ipv6')).toBe('data-display-servervalue--ipv-6');
  });
});

describe('isHidden', () => {
  test("a story tagged '!dev' is out, unless a later tag takes it back", () => {
    expect(isHidden([])).toBe(false);
    expect(isHidden(['autodocs'])).toBe(false);
    expect(isHidden(['autodocs', '!dev', '!autodocs'])).toBe(true);
    expect(isHidden(['!dev', 'dev'])).toBe(false);
  });
});

describe('readStories', () => {
  const Label = ({ text, tone = 'plain' }: { text: string; tone?: string }) => (
    <span data-tone={tone}>{text}</span>
  );
  const inFile: Decorator = Story => (
    <div data-testid="file">
      <Story />
    </div>
  );
  const inStory: Decorator = Story => (
    <i data-testid="story">
      <Story />
    </i>
  );
  const module: StoriesModule = {
    default: {
      title: 'Labels/Label',
      component: Label,
      args: { text: 'From the file' },
      decorators: [inFile],
    },
    Default: {},
    Loud: { args: { tone: 'loud' }, name: 'Very loud' },
    Rendered: { render: (args: Record<string, unknown>) => <b>{String(args.text)}!</b> },
    Wrapped: { decorators: [inStory] },
    OnlyATest: { tags: ['!dev'], play: () => {} },
    notAStory: 'a string export',
  };
  const file = readStories(module);

  test('reads the title, its category and its name', () => {
    expect(file).toMatchObject({ title: 'Labels/Label', category: 'Labels', name: 'Label' });
  });

  test('takes each object export as a story, named as Storybook names it', () => {
    expect(file.stories.map(story => [story.exportName, story.name, story.id])).toEqual([
      ['Default', 'Default', 'labels-label--default'],
      ['Loud', 'Very loud', 'labels-label--loud'],
      ['Rendered', 'Rendered', 'labels-label--rendered'],
      ['Wrapped', 'Wrapped', 'labels-label--wrapped'],
    ]);
  });

  test("renders the component with the file's args under the story's", () => {
    const Loud = file.stories[1].Component;
    render(<Loud />);
    expect(screen.getByText('From the file')).toHaveAttribute('data-tone', 'loud');
  });

  test('uses a render function in place of the component', () => {
    const Rendered = file.stories[2].Component;
    render(<Rendered />);
    expect(screen.getByText('From the file!')).toBeInTheDocument();
  });

  test("puts a story's own decorators inside its file's", () => {
    const Wrapped = file.stories[3].Component;
    render(<Wrapped />);
    expect(screen.getByTestId('file')).toContainElement(screen.getByTestId('story'));
  });
});
