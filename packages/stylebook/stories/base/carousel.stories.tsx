import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const PAGES = ['Overview', 'Activity', 'Files', 'Members', 'Settings'];

const slide = (page: string, index: number) => (
  <div className="flex h-full min-h-28 flex-col items-center justify-center gap-1 rounded-lg border bg-muted text-sm">
    <span className="font-medium">{page}</span>
    <span className="text-xs text-muted-foreground">
      Page {index + 1} of {PAGES.length}
    </span>
  </div>
);

// the buttons sit outside the slides, so each story leaves a margin for them
/** Slides shown a few at a time, moved with arrows or a swipe. */
const meta = {
  title: 'Data display/Carousel',
  component: Carousel,
  args: { orientation: 'horizontal', className: 'mx-12 w-56' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ORIENTATIONS },
  },
  render: args => (
    <Carousel {...args}>
      <CarouselContent>
        {PAGES.map((page, index) => (
          <CarouselItem key={page}>{slide(page, index)}</CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// two slides in view, each starting at the left edge
export const TwoInView: Story = {
  args: { opts: { align: 'start' }, className: 'mx-12 w-80' },
  render: args => (
    <Carousel {...args}>
      <CarouselContent>
        {PAGES.map((page, index) => (
          <CarouselItem key={page} className="basis-1/2">
            {slide(page, index)}
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};

// the gap is the content's negative margin and each slide's padding, set together
export const SmallGap: Story = {
  args: { opts: { align: 'start' }, className: 'mx-12 w-80' },
  render: args => (
    <Carousel {...args}>
      <CarouselContent className="-ml-1">
        {PAGES.map((page, index) => (
          <CarouselItem key={page} className="basis-1/2 pl-1">
            {slide(page, index)}
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};

// after the last slide comes the first, so neither button is ever disabled
export const Loop: Story = { args: { opts: { loop: true } } };

// a vertical carousel needs a height on its content
export const Vertical: Story = {
  args: { orientation: 'vertical', className: 'my-12 w-56' },
  render: args => (
    <Carousel {...args}>
      <CarouselContent className="h-32">
        {PAGES.map((page, index) => (
          <CarouselItem key={page}>{slide(page, index)}</CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};

// the buttons take the Button's variant and size
export const GhostButtons: Story = {
  render: args => (
    <Carousel {...args}>
      <CarouselContent>
        {PAGES.map((page, index) => (
          <CarouselItem key={page}>{slide(page, index)}</CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious variant="ghost" size="icon" />
      <CarouselNext variant="ghost" size="icon" />
    </Carousel>
  ),
};

// with no buttons the slides are dragged, or moved with the arrow keys
export const WithoutButtons: Story = {
  args: { className: 'w-56' },
  render: args => (
    <Carousel {...args}>
      <CarouselContent>
        {PAGES.map((page, index) => (
          <CarouselItem key={page}>{slide(page, index)}</CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  ),
};
