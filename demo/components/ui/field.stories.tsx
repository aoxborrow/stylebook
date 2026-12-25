import { useId } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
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

// a field with a text input. Each takes its ids from useId, since the showcase shows every
// story on one page
function HostField({
  error,
  disabled = false,
  ...props
}: FieldProps & { error?: React.ReactNode; disabled?: boolean }) {
  const id = useId();
  return (
    <Field data-invalid={error ? true : undefined} data-disabled={disabled || undefined} {...props}>
      <FieldLabel htmlFor={id}>Extra host</FieldLabel>
      <Input
        id={id}
        placeholder="api.example.com"
        defaultValue={error ? 'api.example' : undefined}
        aria-invalid={error ? true : undefined}
        disabled={disabled}
      />
      <FieldDescription>Scan this host as well as the site’s own hostname.</FieldDescription>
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

const meta = {
  title: 'Actions and forms/Field',
  component: Field,
  args: { orientation: 'vertical', className: 'max-w-sm' },
  argTypes: {
    orientation: { control: 'select', options: ORIENTATIONS },
  },
  parameters: { layout: 'padded' },
  render: args => <HostField {...args} />,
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
        title="Include subdomains"
        description="Scan www, api and the other common names too."
      />
      <Field {...args}>
        <FieldContent>
          <FieldTitle>Stop on slowdown</FieldTitle>
          <FieldDescription>Stop the scan when the site starts to answer slowly.</FieldDescription>
        </FieldContent>
        <Switch aria-label="Stop on slowdown" />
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
              <FieldTitle>Extra host</FieldTitle>
              <FieldDescription>
                Scan this host as well as the site’s own hostname.
              </FieldDescription>
            </FieldContent>
            <Input placeholder="api.example.com" aria-label="Extra host" />
          </Field>
        </FieldGroup>
      ))}
    </div>
  ),
};

export const Invalid: Story = {
  render: args => (
    <HostField {...args} error={<FieldError>Enter a hostname or an IP address.</FieldError>} />
  ),
};

// FieldError draws a list from several errors, and one line from repeats of the same error
export const ErrorList: Story = {
  render: args => (
    <HostField
      {...args}
      error={
        <FieldError
          errors={[
            { message: 'The hostname has no top-level domain.' },
            { message: 'The host did not answer on port 443.' },
            { message: 'The host did not answer on port 443.' },
          ]}
        />
      }
    />
  ),
};

export const Disabled: Story = {
  render: args => <HostField {...args} disabled />,
};

// a set of fields under a legend, with a separator between its groups
export const WithFieldSet: Story = {
  render: () => (
    <FieldSet className="max-w-sm">
      <FieldLegend>Weekly scan</FieldLegend>
      <FieldDescription>Scan a site every week and alert on new findings.</FieldDescription>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="field-set-site">Site</FieldLabel>
          <Input id="field-set-site" placeholder="example.com" />
        </Field>
        <FieldSeparator />
        <Field>
          <FieldLabel htmlFor="field-set-email">Alert email</FieldLabel>
          <Input id="field-set-email" type="email" placeholder="security@example.com" />
        </Field>
        <FieldSeparator>or</FieldSeparator>
        <Field>
          <FieldLabel htmlFor="field-set-webhook">Webhook URL</FieldLabel>
          <Input id="field-set-webhook" type="url" placeholder="https://example.com/hooks/scan" />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};

// the legend at a label's size, over a group of checkboxes
export const CheckboxGroup: Story = {
  render: () => (
    <FieldSet className="max-w-sm">
      <FieldLegend variant="label">Severities</FieldLegend>
      <FieldDescription>The findings to send an alert for.</FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        {['Critical and high', 'Medium', 'Low'].map((severities, index) => (
          <ChoiceField
            key={severities}
            control={id => <Checkbox id={id} defaultChecked={index < 2} />}
            title={severities}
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
        { title: 'New findings', description: 'A scan found a flaw it had not seen.' },
        { title: 'Certificate expiry', description: 'A certificate expires within 14 days.' },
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
