import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';

const POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

// one toast of each type, shown by the host with the given id
const TYPES = [
  { label: 'Default', show: (toasterId?: string) => toast('Link copied', { toasterId }) },
  {
    label: 'Success',
    show: (toasterId?: string) => toast.success('Changes saved', { toasterId }),
  },
  {
    label: 'Info',
    show: (toasterId?: string) => toast.info('A new version is available', { toasterId }),
  },
  {
    label: 'Warning',
    show: (toasterId?: string) => toast.warning('Your trial ends in 6 days', { toasterId }),
  },
  {
    label: 'Error',
    show: (toasterId?: string) => toast.error('The file could not be uploaded', { toasterId }),
  },
  {
    // a loading toast stays until it is dismissed, so this one goes after 4 seconds
    label: 'Loading',
    show: (toasterId?: string) => {
      const id = toast.loading('Uploading report.pdf', { toasterId });
      setTimeout(() => toast.dismiss(id), 4000);
    },
  },
];

const typeButtons = (toasterId?: string) => (
  <div className="flex flex-wrap items-center gap-3">
    {TYPES.map(type => (
      <Button key={type.label} variant="outline" onClick={() => type.show(toasterId)}>
        {type.label}
      </Button>
    ))}
  </div>
);

// every story has its own host, named by id, and its toasts name that host: several hosts on
// one page would otherwise each show every toast
/** Short messages that appear at an edge of the screen and leave by themselves. */
const meta = {
  title: 'Feedback/Sonner',
  component: Toaster,
  args: { id: 'sonner-default', position: 'bottom-right', richColors: false, closeButton: false },
  argTypes: {
    position: { control: 'select', options: POSITIONS },
  },
  render: args => (
    <>
      <Toaster {...args} />
      <Button variant="outline" onClick={() => toast('Link copied', { toasterId: args.id })}>
        Copy link
      </Button>
    </>
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Types: Story = {
  args: { id: 'sonner-types' },
  render: args => (
    <>
      <Toaster {...args} />
      {typeButtons(args.id)}
    </>
  ),
};

export const WithDescription: Story = {
  args: { id: 'sonner-description' },
  render: args => (
    <>
      <Toaster {...args} />
      <Button
        variant="outline"
        onClick={() =>
          toast.success('Event has been created', {
            toasterId: args.id,
            description: 'Sunday, December 3 at 9:00 AM',
          })
        }
      >
        Create event
      </Button>
    </>
  ),
};

export const WithAction: Story = {
  args: { id: 'sonner-action' },
  render: args => (
    <>
      <Toaster {...args} />
      <Button
        variant="outline"
        onClick={() =>
          toast('File deleted', {
            toasterId: args.id,
            description: 'report.pdf was moved to the trash.',
            action: { label: 'Undo', onClick: () => {} },
          })
        }
      >
        Delete file
      </Button>
    </>
  ),
};

// a loading toast that turns into a success once its promise settles
export const PromiseToast: Story = {
  name: 'Promise',
  args: { id: 'sonner-promise' },
  render: args => (
    <>
      <Toaster {...args} />
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(new Promise(resolve => setTimeout(resolve, 2000)), {
            toasterId: args.id,
            loading: 'Uploading 7 files',
            success: 'Uploaded 7 files',
            error: 'The upload failed',
          })
        }
      >
        Upload files
      </Button>
    </>
  ),
};

export const RichColors: Story = {
  args: { id: 'sonner-rich-colors', richColors: true },
  render: Types.render,
};

export const CloseButton: Story = {
  args: { id: 'sonner-close-button', closeButton: true },
  render: Types.render,
};

// every toast open at once and not stacked
export const Expanded: Story = {
  args: { id: 'sonner-expanded', expand: true },
  render: Types.render,
};

export const TopCenter: Story = {
  args: { id: 'sonner-top-center', position: 'top-center' },
  render: Types.render,
};
