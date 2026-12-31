import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ChevronRightIcon, FileTextIcon, FolderIcon } from 'lucide-react';
import { Link } from '../link';
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker';
import { Spinner } from '@/components/ui/spinner';

const VARIANTS = ['default', 'separator', 'border'] as const;

/** A line in a conversation that notes an event, such as a date or a step the assistant took. */
const meta = {
  title: 'Conversation/Marker',
  component: Marker,
  args: { variant: 'default', className: 'w-80' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
  },
  render: args => (
    <Marker {...args}>
      <MarkerContent>Opened the meeting notes</MarkerContent>
    </Marker>
  ),
} satisfies Meta<typeof Marker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcon: Story = {
  render: args => (
    <Marker {...args}>
      <MarkerIcon>
        <FolderIcon />
      </MarkerIcon>
      <MarkerContent>Explored 4 files</MarkerContent>
    </Marker>
  ),
};

// centered text with a rule on each side, to divide a conversation
export const Separator: Story = {
  args: { variant: 'separator' },
  render: args => (
    <Marker {...args}>
      <MarkerContent>Today</MarkerContent>
    </Marker>
  ),
};

export const Border: Story = { args: { variant: 'border' }, render: WithIcon.render };

// work in progress: a spinner, and text that shimmers
export const Loading: Story = {
  render: args => (
    <Marker {...args} role="status">
      <MarkerIcon>
        <Spinner />
      </MarkerIcon>
      <MarkerContent className="shimmer">Reading project files</MarkerContent>
    </Marker>
  ),
};

export const AsLink: Story = {
  render: args => (
    <Marker {...args} render={<Link href="/" />}>
      <MarkerIcon>
        <FileTextIcon />
      </MarkerIcon>
      <MarkerContent>The summary of the notes is ready</MarkerContent>
    </Marker>
  ),
};

// the whole marker as a button, ending in a chevron. The hover color is the caller's
export const AsButton: Story = {
  render: args => (
    <Marker
      {...args}
      render={
        <button
          type="button"
          className="transition-colors hover:text-foreground"
          onClick={() => {}}
        />
      }
    >
      <MarkerIcon>
        <FolderIcon />
      </MarkerIcon>
      <MarkerContent className="flex-1">Explored 4 files</MarkerContent>
      <MarkerIcon>
        <ChevronRightIcon />
      </MarkerIcon>
    </Marker>
  ),
};
