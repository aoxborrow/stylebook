import { useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Button } from '@/components/ui/button';
import { createToastManager, Toaster } from '@/components/ui/toast';

type Toasts = ReturnType<typeof createToastManager>;
type ToasterProps = React.ComponentProps<typeof Toaster>;

// the icon a toast draws comes from its type
const TYPES = [
  { label: 'Default', toast: { title: 'Link copied' } },
  { label: 'Success', toast: { type: 'success', title: 'Changes saved' } },
  { label: 'Info', toast: { type: 'info', title: 'A new version is available' } },
  { label: 'Warning', toast: { type: 'warning', title: 'Your trial ends in 6 days' } },
  { label: 'Error', toast: { type: 'error', title: 'The file could not be uploaded' } },
  // a loading toast would stay until it is closed, so this one is given a timeout
  { label: 'Loading', toast: { type: 'loading', title: 'Uploading report.pdf', timeout: 4000 } },
];

// a host with a manager of its own, and the buttons that add toasts to it. Hosts that shared
// the stock manager would each show every toast, and the stylebook has every story on one page
function Host({
  buttons,
  ...props
}: ToasterProps & { buttons: { label: string; show: (toasts: Toasts) => void }[] }) {
  const [toasts] = useState(createToastManager);
  return (
    <Toaster {...props} toastManager={toasts}>
      <div className="flex flex-wrap items-center gap-3">
        {buttons.map(button => (
          <Button key={button.label} variant="outline" onClick={() => button.show(toasts)}>
            {button.label}
          </Button>
        ))}
      </div>
    </Toaster>
  );
}

const typeButtons = TYPES.map(type => ({
  label: type.label,
  show: (toasts: Toasts) => {
    toasts.add(type.toast);
  },
}));

// timeout is how long a toast stays, in milliseconds, and limit is how many show at once
/** A short message that appears at an edge of the screen and leaves by itself. */
const meta = {
  title: 'Feedback/Toast',
  component: Toaster,
  args: { timeout: 5000, limit: 3 },
  render: args => (
    <Host
      {...args}
      buttons={[
        {
          label: 'Copy link',
          show: toasts => {
            toasts.add({ title: 'Link copied' });
          },
        },
      ]}
    />
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Types: Story = {
  render: args => <Host {...args} buttons={typeButtons} />,
};

export const WithDescription: Story = {
  render: args => (
    <Host
      {...args}
      buttons={[
        {
          label: 'Create event',
          show: toasts => {
            toasts.add({
              type: 'success',
              title: 'Event has been created',
              description: 'Sunday, December 3 at 9:00 AM',
            });
          },
        },
      ]}
    />
  ),
};

export const WithAction: Story = {
  render: args => (
    <Host
      {...args}
      buttons={[
        {
          label: 'Delete file',
          show: toasts => {
            const id = toasts.add({
              title: 'File deleted',
              description: 'report.pdf was moved to the trash.',
              actionProps: { children: 'Undo', onClick: () => toasts.close(id) },
            });
          },
        },
      ]}
    />
  ),
};

// a loading toast that turns into a success once its promise settles
export const PromiseToast: Story = {
  name: 'Promise',
  render: args => (
    <Host
      {...args}
      buttons={[
        {
          label: 'Upload files',
          show: toasts => {
            void toasts.promise(new Promise(resolve => setTimeout(resolve, 2000)), {
              loading: 'Uploading 7 files',
              success: 'Uploaded 7 files',
              error: 'The upload failed',
            });
          },
        },
      ]}
    />
  ),
};

// a timeout of 0 keeps a toast until it is closed
export const Persistent: Story = {
  args: { timeout: 0 },
  render: args => (
    <Host
      {...args}
      buttons={[
        {
          label: 'Create API key',
          show: toasts => {
            toasts.add({
              type: 'warning',
              title: 'Copy the key now',
              description: 'It is shown once.',
            });
          },
        },
      ]}
    />
  ),
};

// only the newest toast shows, and the ones before it wait behind
export const LimitOfOne: Story = {
  args: { limit: 1 },
  render: Types.render,
};
