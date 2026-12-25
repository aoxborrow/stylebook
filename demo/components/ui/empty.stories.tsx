import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { BellOffIcon, SearchXIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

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
        <EmptyTitle>No findings found</EmptyTitle>
        <EmptyDescription>
          example.com has no critical findings. Try another severity or clear the search.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => {}}>Show all findings</Button>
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
        <EmptyTitle>No alerts yet</EmptyTitle>
        <EmptyDescription>An alert shows here when a new flaw affects a site.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const HeaderOnly: Story = {
  render: args => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyTitle>The scan was cancelled</EmptyTitle>
        <EmptyDescription>No request was sent to example.com.</EmptyDescription>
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
          <BellOffIcon />
        </EmptyMedia>
        <EmptyTitle>No sites</EmptyTitle>
        <EmptyDescription>Add a site to scan it and get a report of its findings.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex gap-2">
          <Button onClick={() => {}}>Add a site</Button>
          <Button variant="outline" onClick={() => {}}>
            Import sites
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
        <EmptyTitle>No security contact</EmptyTitle>
        <EmptyDescription>
          No security.txt file for example.com names a contact.{' '}
          <a href="https://www.rfc-editor.org/rfc/rfc9116">How the file works</a>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};
