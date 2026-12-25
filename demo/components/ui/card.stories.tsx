import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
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

const HOSTS = ['www.example.com', 'api.example.com'];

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
        <CardTitle>example.com</CardTitle>
        <CardDescription>Added on 14 August 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <p>The last scan found two open findings, and one of them is proven.</p>
      </CardContent>
      <CardFooter>
        <span className="text-muted-foreground">Scanned 2 hours ago</span>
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
        <CardTitle>Hosts</CardTitle>
        <CardDescription>The hosts a scan of example.com covers</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" onClick={() => {}}>
            Rescan
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-1 font-mono text-xs">
          {HOSTS.map(host => (
            <li key={host}>{host}</li>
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
        <CardTitle>Open findings</CardTitle>
        <CardDescription>2 high severity</CardDescription>
      </CardHeader>
      <CardContent>
        <p>The findings for example.com are listed with the most severe one first.</p>
      </CardContent>
      <CardFooter className="border-t">
        <span className="text-muted-foreground">Grade C</span>
      </CardFooter>
    </Card>
  ),
};

export const HeaderOnly: Story = {
  render: args => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Proof</CardTitle>
        <CardDescription>GET /downloads/site-backup.zip HTTP/1.1</CardDescription>
      </CardHeader>
    </Card>
  ),
};

export const ContentOnly: Story = {
  render: args => (
    <Card {...args}>
      <CardContent>
        <p>No open finding was found for example.com.</p>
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
            <p>example.com was scanned from 203.0.113.10.</p>
          </CardContent>
          <CardFooter>
            <span className="text-muted-foreground">Grade B</span>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
};
