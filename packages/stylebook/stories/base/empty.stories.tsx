import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { BellOffIcon, FolderIcon, SearchXIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

/** What a view shows when it has nothing to list, with a way to begin. */
const meta = {
  title: 'Feedback/Empty',
  component: Empty,
  parameters: { layout: 'padded' },
  render: args => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon />
        </EmptyMedia>
        <EmptyTitle>No tasks found</EmptyTitle>
        <EmptyDescription>
          This project has no overdue tasks. Try another status or clear the search.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => {}}>Show all tasks</Button>
      </EmptyContent>
    </Empty>
  ),
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the media's default variant leaves the icon bare, at the size the caller gives it
export const BareMedia: Story = {
  render: args => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia>
          <BellOffIcon className="size-10 text-muted-foreground" />
        </EmptyMedia>
        <EmptyTitle>No notifications</EmptyTitle>
        <EmptyDescription>
          You’re all caught up. New notifications will appear here.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const HeaderOnly: Story = {
  render: args => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyTitle>The upload was cancelled</EmptyTitle>
        <EmptyDescription>No file was added to the project.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

// a border class draws the dashed edge the stock classes set up
export const Outlined: Story = {
  args: { className: 'border' },
  render: args => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderIcon />
        </EmptyMedia>
        <EmptyTitle>No projects</EmptyTitle>
        <EmptyDescription>
          Create a project to share files and tasks with your team.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex gap-2">
          <Button onClick={() => {}}>New project</Button>
          <Button variant="outline" onClick={() => {}}>
            Import projects
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  ),
};

export const WithLink: Story = {
  render: args => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon />
        </EmptyMedia>
        <EmptyTitle>404 - Not found</EmptyTitle>
        <EmptyDescription>
          The page you’re looking for doesn’t exist. Need help?{' '}
          <a href="https://example.com/support">Contact support</a>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};
