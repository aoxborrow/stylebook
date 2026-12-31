import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { CircleAlertIcon, InfoIcon } from 'lucide-react';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

const VARIANTS = ['default', 'destructive'] as const;

/** A message set apart in the content, with an optional icon and title. */
const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  parameters: { layout: 'padded' },
  args: { variant: 'default', className: 'max-w-xl' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
  },
  render: args => (
    <Alert {...args}>
      <InfoIcon />
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>You can add components to your app using the cli.</AlertDescription>
    </Alert>
  ),
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Destructive: Story = {
  args: { variant: 'destructive' },
  render: args => (
    <Alert {...args}>
      <CircleAlertIcon />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>Your session has expired. Please log in again.</AlertDescription>
    </Alert>
  ),
};

export const WithoutIcon: Story = {
  render: args => (
    <Alert {...args}>
      <AlertTitle>Update available</AlertTitle>
      <AlertDescription>A new version of the app is ready to install.</AlertDescription>
    </Alert>
  ),
};

export const TitleOnly: Story = {
  render: args => (
    <Alert {...args}>
      <InfoIcon />
      <AlertTitle>You have 2 unread messages</AlertTitle>
    </Alert>
  ),
};

export const DescriptionOnly: Story = {
  render: args => (
    <Alert {...args}>
      <InfoIcon />
      <AlertDescription>
        Invoices are sent on the first day of each month. See{' '}
        <a href="#billing">your billing settings</a>.
      </AlertDescription>
    </Alert>
  ),
};

export const WithAction: Story = {
  render: args => (
    <Alert {...args}>
      <InfoIcon />
      <AlertTitle>Sync is paused</AlertTitle>
      <AlertDescription>Your files stopped syncing on 12 December.</AlertDescription>
      <AlertAction>
        <Button size="xs" variant="outline" onClick={() => {}}>
          Resume
        </Button>
      </AlertAction>
    </Alert>
  ),
};

export const AllVariants: Story = {
  render: args => (
    <div className="grid max-w-xl gap-3">
      {VARIANTS.map(variant => (
        <Alert key={variant} {...args} variant={variant}>
          <CircleAlertIcon />
          <AlertTitle>{variant}</AlertTitle>
          <AlertDescription>Your free trial ends in 6 days.</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
};
