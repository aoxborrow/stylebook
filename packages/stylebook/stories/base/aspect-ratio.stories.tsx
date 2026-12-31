import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { AspectRatio } from '@/components/ui/aspect-ratio';

// a picture with no request to make: a page's screenshot, drawn as a data URL
const SCREENSHOT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill='%23e7e5e4'/%3E%3Crect width='320' height='24' fill='%2344403c'/%3E%3Crect x='96' y='7' width='128' height='10' rx='5' fill='%2378716c'/%3E%3Crect x='24' y='48' width='150' height='14' rx='3' fill='%2378716c'/%3E%3Crect x='24' y='74' width='240' height='8' rx='3' fill='%23a8a29e'/%3E%3Crect x='24' y='90' width='200' height='8' rx='3' fill='%23a8a29e'/%3E%3Crect x='24' y='122' width='72' height='22' rx='4' fill='%233c7eb7'/%3E%3C/svg%3E";

const label = (text: string) => (
  <span className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
    {text}
  </span>
);

// the ratio is width over height, and the box takes its width from its className
/** A box that keeps its content at a set ratio of width to height. */
const meta = {
  title: 'Layout/Aspect ratio',
  component: AspectRatio,
  args: { ratio: 16 / 9, className: 'w-72 rounded-lg bg-muted', children: label('16:9') },
} satisfies Meta<typeof AspectRatio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Square: Story = {
  args: { ratio: 1, className: 'w-40 rounded-lg bg-muted', children: label('1:1') },
};

export const Portrait: Story = {
  args: { ratio: 9 / 16, className: 'w-28 rounded-lg bg-muted', children: label('9:16') },
};

export const Ultrawide: Story = { args: { ratio: 21 / 9, children: label('21:9') } };

// a picture fills the box and is cropped to it
export const WithImage: Story = {
  args: { ratio: 4 / 3, className: 'w-56 overflow-hidden rounded-lg border' },
  render: args => (
    <AspectRatio {...args}>
      <div
        role="img"
        aria-label="Screenshot of the home page"
        className="size-full bg-cover bg-center"
        style={{ backgroundImage: `url("${SCREENSHOT}")` }}
      />
    </AspectRatio>
  ),
};
