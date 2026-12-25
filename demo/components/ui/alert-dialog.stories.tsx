import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Trash2Icon } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

const SIZES = ['default', 'sm'] as const;

// the size is a prop of the content, so the content is the component the controls edit
const meta = {
  title: 'Overlays/Alert dialog',
  component: AlertDialogContent,
  args: { size: 'default' },
  argTypes: {
    size: { control: 'select', options: SIZES },
  },
  render: args => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Remove site</AlertDialogTrigger>
      <AlertDialogContent {...args}>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove example.com?</AlertDialogTitle>
          <AlertDialogDescription>
            Its scans stop, and its findings and its reports are deleted. This can’t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => {}}>
            Remove site
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
} satisfies Meta<typeof AlertDialogContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: 'sm' },
  render: args => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Revoke key</AlertDialogTrigger>
      <AlertDialogContent {...args}>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke this API key?</AlertDialogTitle>
          <AlertDialogDescription>Requests signed with it start to fail.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => {}}>
            Revoke
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const WithMedia: Story = {
  render: args => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Delete report</AlertDialogTrigger>
      <AlertDialogContent {...args}>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete the example.com report?</AlertDialogTitle>
          <AlertDialogDescription>
            All 14 findings in the report are removed, and its shared link stops working for
            everyone who has it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep report</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => {}}>
            Delete report
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const SmallWithMedia: Story = {
  args: { size: 'sm' },
  render: WithMedia.render,
};

// the cancel button takes the button's variants and sizes
export const CancelVariants: Story = {
  render: args => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Discard changes</AlertDialogTrigger>
      <AlertDialogContent {...args}>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
          <AlertDialogDescription>
            The edits to the scan schedule of example.com have not been saved.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost">Keep editing</AlertDialogCancel>
          <AlertDialogAction onClick={() => {}}>Discard</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};
