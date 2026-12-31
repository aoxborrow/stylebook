import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const SIZES = ['default', 'sm'] as const;

const DOMAINS = ['www.example.com', 'api.example.com'];

/** A bordered surface that groups content, with a header and a footer. */
const meta = {
  title: 'Layout/Card',
  component: Card,
  args: { size: 'default', className: 'w-88' },
  argTypes: {
    size: { control: 'select', options: SIZES },
  },
  render: args => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Team Settings</CardTitle>
        <CardDescription>Manage your team preferences</CardDescription>
      </CardHeader>
      <CardContent>
        <p>Configure team members, permissions, and notifications.</p>
      </CardContent>
      <CardFooter>
        <span className="text-muted-foreground">Updated 2 hours ago</span>
      </CardFooter>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: 'sm' } };

export const WithAction: Story = {
  render: args => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Domains</CardTitle>
        <CardDescription>The domains that point to this project</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" onClick={() => {}}>
            Refresh
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-1 font-mono text-xs">
          {DOMAINS.map(domain => (
            <li key={domain}>{domain}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  ),
};

// a header or footer with its own rule takes the card's spacing under or over it
export const WithRules: Story = {
  render: args => (
    <Card {...args}>
      <CardHeader className="border-b">
        <CardTitle>Notifications</CardTitle>
        <CardDescription>You have 3 unread messages.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>Your messages are listed with the newest one first.</p>
      </CardContent>
      <CardFooter className="border-t">
        <span className="text-muted-foreground">Updated today</span>
      </CardFooter>
    </Card>
  ),
};

export const HeaderOnly: Story = {
  render: args => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Quick Stats</CardTitle>
        <CardDescription>Your account summary at a glance. Click for details.</CardDescription>
      </CardHeader>
    </Card>
  ),
};

export const ContentOnly: Story = {
  render: args => (
    <Card {...args}>
      <CardContent>
        <p>This is a minimal card with only content.</p>
      </CardContent>
    </Card>
  ),
};

export const Sizes: Story = {
  render: args => (
    <div className="flex flex-wrap items-start gap-4">
      {SIZES.map(size => (
        <Card key={size} {...args} size={size}>
          <CardHeader>
            <CardTitle>{size}</CardTitle>
            <CardDescription>The card’s spacing and title size</CardDescription>
          </CardHeader>
          <CardContent>
            <p>The content sits under the header.</p>
          </CardContent>
          <CardFooter>
            <span className="text-muted-foreground">Footer</span>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
};
