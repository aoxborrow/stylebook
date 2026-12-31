import { useId } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { MailIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type LabelProps = React.ComponentProps<typeof Label>;

// a label over its input. The id comes from useId, since the stylebook shows every story on one
// page
function LabelledInput({ disabled = false, ...props }: LabelProps & { disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex w-72 flex-col-reverse gap-2">
      <Input id={id} className="peer" placeholder="m@example.com" disabled={disabled} />
      <Label htmlFor={id} {...props} />
    </div>
  );
}

/** The name of a form control. */
const meta = {
  title: 'Actions and forms/Label',
  component: Label,
  args: { children: 'Your email address' },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcon: Story = {
  render: args => (
    <Label {...args}>
      <MailIcon className="size-4" />
      {args.children}
    </Label>
  ),
};

export const WithInput: Story = {
  render: args => <LabelledInput {...args} />,
};

// a label after a disabled control marked as its peer dims with it
export const DisabledPeer: Story = {
  render: args => <LabelledInput {...args} disabled />,
};

// a label inside a group marked as disabled dims, and takes no clicks
export const DisabledGroup: Story = {
  render: args => (
    <div className="group" data-disabled="true">
      <Label {...args} />
    </div>
  ),
};
