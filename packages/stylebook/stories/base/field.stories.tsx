import { useId } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

const ORIENTATIONS = ['vertical', 'horizontal', 'responsive'] as const;

type FieldProps = React.ComponentProps<typeof Field>;

// a field with a text input. Each takes its ids from useId, since the stylebook shows every
// story on one page
function UsernameField({
  error,
  disabled = false,
  ...props
}: FieldProps & { error?: React.ReactNode; disabled?: boolean }) {
  const id = useId();
  return (
    <Field data-invalid={error ? true : undefined} data-disabled={disabled || undefined} {...props}>
      <FieldLabel htmlFor={id}>Username</FieldLabel>
      <Input
        id={id}
        placeholder="jane_doe"
        defaultValue={error ? 'jd' : undefined}
        aria-invalid={error ? true : undefined}
        disabled={disabled}
      />
      <FieldDescription>Choose a unique username for your account.</FieldDescription>
      {error}
    </Field>
  );
}

// a field whose control sits beside its label and description
function ChoiceField({
  control,
  title,
  description,
  ...props
}: Omit<FieldProps, 'title'> & {
  control: (id: string) => React.ReactNode;
  title: string;
  description?: string;
}) {
  const id = useId();
  return (
    <Field orientation="horizontal" {...props}>
      {control(id)}
      <FieldContent>
        <FieldLabel htmlFor={id}>{title}</FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
      </FieldContent>
    </Field>
  );
}

/** A form control with its label, its description and its error. */
const meta = {
  title: 'Actions and forms/Field',
  component: Field,
  args: { orientation: 'vertical', className: 'max-w-sm' },
  argTypes: {
    orientation: { control: 'select', options: ORIENTATIONS },
  },
  parameters: { layout: 'padded' },
  render: args => <UsernameField {...args} />,
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the control beside its label: a checkbox ahead of it, a switch after it
export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  render: args => (
    <FieldGroup className="max-w-sm">
      <ChoiceField
        {...args}
        control={id => <Checkbox id={id} defaultChecked />}
        title="Include archived projects"
        description="Show archived projects in lists and in search."
      />
      <Field {...args}>
        <FieldContent>
          <FieldTitle>Weekly summary</FieldTitle>
          <FieldDescription>Send an email every Monday with the week’s activity.</FieldDescription>
        </FieldContent>
        <Switch aria-label="Weekly summary" />
      </Field>
    </FieldGroup>
  ),
};

// stacked in a narrow field group, side by side once the group is 28rem wide
export const Responsive: Story = {
  args: { orientation: 'responsive' },
  render: args => (
    <div className="flex flex-col gap-8">
      {['max-w-sm', 'max-w-2xl'].map(width => (
        <FieldGroup key={width} className={width}>
          <Field {...args} className={undefined}>
            <FieldContent>
              <FieldTitle>Username</FieldTitle>
              <FieldDescription>Choose a unique username for your account.</FieldDescription>
            </FieldContent>
            <Input placeholder="jane_doe" aria-label="Username" />
          </Field>
        </FieldGroup>
      ))}
    </div>
  ),
};

export const Invalid: Story = {
  render: args => (
    <UsernameField {...args} error={<FieldError>Use at least 3 characters.</FieldError>} />
  ),
};

// FieldError draws a list from several errors, and one line from repeats of the same error
export const ErrorList: Story = {
  render: args => (
    <UsernameField
      {...args}
      error={
        <FieldError
          errors={[
            { message: 'Use at least 3 characters.' },
            { message: 'That username is already taken.' },
            { message: 'That username is already taken.' },
          ]}
        />
      }
    />
  ),
};

export const Disabled: Story = {
  render: args => <UsernameField {...args} disabled />,
};

// a set of fields under a legend, with a separator between its groups
export const WithFieldSet: Story = {
  render: () => (
    <FieldSet className="max-w-sm">
      <FieldLegend>Weekly summary</FieldLegend>
      <FieldDescription>Send a summary of a project’s activity every week.</FieldDescription>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="field-set-project">Project</FieldLabel>
          <Input id="field-set-project" placeholder="Website redesign" />
        </Field>
        <FieldSeparator />
        <Field>
          <FieldLabel htmlFor="field-set-email">Email</FieldLabel>
          <Input id="field-set-email" type="email" placeholder="m@example.com" />
        </Field>
        <FieldSeparator>or</FieldSeparator>
        <Field>
          <FieldLabel htmlFor="field-set-webhook">Webhook URL</FieldLabel>
          <Input
            id="field-set-webhook"
            type="url"
            placeholder="https://example.com/hooks/summary"
          />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};

// the legend at a label's size, over a group of checkboxes
export const CheckboxGroup: Story = {
  render: () => (
    <FieldSet className="max-w-sm">
      <FieldLegend variant="label">Show these items on the desktop</FieldLegend>
      <FieldDescription>Select the items you want to show on the desktop.</FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        {['Hard disks', 'External disks', 'Connected servers'].map((item, index) => (
          <ChoiceField
            key={item}
            control={id => <Checkbox id={id} defaultChecked={index < 2} />}
            title={item}
            className="[&_label]:font-normal"
          />
        ))}
      </FieldGroup>
    </FieldSet>
  ),
};

// a label around a whole field is a card that takes the checked color
export const ChoiceCards: Story = {
  render: () => (
    <FieldGroup className="max-w-sm gap-3">
      {[
        { title: 'New comments', description: 'Someone commented on one of your files.' },
        { title: 'Invoice due', description: 'An invoice is due within 14 days.' },
      ].map((alert, index) => (
        <FieldLabel key={alert.title}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{alert.title}</FieldTitle>
              <FieldDescription>{alert.description}</FieldDescription>
            </FieldContent>
            <Checkbox defaultChecked={index === 0} />
          </Field>
        </FieldLabel>
      ))}
    </FieldGroup>
  ),
};
