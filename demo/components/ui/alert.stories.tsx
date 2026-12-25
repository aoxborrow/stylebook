import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { CircleAlertIcon, InfoIcon } from 'lucide-react';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

const VARIANTS = ['default', 'destructive'] as const;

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
      <AlertTitle>This report is from the last scan</AlertTitle>
      <AlertDescription>
        These findings for example.com are from the scan on 8 December. Scan it again to test the
        site as it is now.
      </AlertDescription>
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
      <AlertTitle>The scan failed</AlertTitle>
      <AlertDescription>
        www.example.com did not answer within 30 seconds. Check that the site is reachable.
      </AlertDescription>
    </Alert>
  ),
};

export const WithoutIcon: Story = {
  render: args => (
    <Alert {...args}>
      <AlertTitle>No security contact</AlertTitle>
      <AlertDescription>example.com has no security.txt file to name one.</AlertDescription>
    </Alert>
  ),
};

export const TitleOnly: Story = {
  render: args => (
    <Alert {...args}>
      <InfoIcon />
      <AlertTitle>example.com has 2 open findings</AlertTitle>
    </Alert>
  ),
};

export const DescriptionOnly: Story = {
  render: args => (
    <Alert {...args}>
      <InfoIcon />
      <AlertDescription>
        A security.txt file tells a researcher where to report a flaw they find. See{' '}
        <a href="https://www.rfc-editor.org/rfc/rfc9116">RFC 9116</a>.
      </AlertDescription>
    </Alert>
  ),
};

export const WithAction: Story = {
  render: args => (
    <Alert {...args}>
      <InfoIcon />
      <AlertTitle>Scans are paused</AlertTitle>
      <AlertDescription>Scans of example.com stopped on 12 December.</AlertDescription>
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
          <AlertDescription>The certificate for example.com expires in 6 days.</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
};
