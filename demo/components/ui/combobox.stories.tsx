import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/components/ui/combobox';

const CHECKS = [
  'Cookies',
  'CORS',
  'Exposed files',
  'Forms',
  'Headers',
  'Known flaws',
  'Open ports',
  'Redirects',
  'TLS',
];

const GROUPS = [
  { value: 'Server', items: ['Open ports', 'TLS'] },
  { value: 'Responses', items: ['Cookies', 'Headers'] },
  { value: 'Content', items: ['Exposed files', 'Forms'] },
];

function Options() {
  return (
    <ComboboxContent>
      <ComboboxEmpty>No checks found.</ComboboxEmpty>
      <ComboboxList>
        {(item: string) => (
          <ComboboxItem key={item} value={item}>
            {item}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  );
}

// the chips need their own element to anchor the list to, which is a hook's
function Chips() {
  const anchor = useComboboxAnchor();
  return (
    <Combobox items={CHECKS} multiple defaultValue={['Cookies', 'TLS']}>
      <ComboboxChips ref={anchor} className="w-72">
        <ComboboxValue>
          {(values: string[]) => (
            <>
              {values.map(value => (
                <ComboboxChip key={value}>{value}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Checks" />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No checks found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

// the trigger and clear buttons are props of the input, so the input is the component the
// controls edit
const meta = {
  title: 'Actions and forms/Combobox',
  component: ComboboxInput,
  args: {
    'placeholder': 'Search checks',
    'aria-label': 'Check',
    'showTrigger': true,
    'showClear': false,
    'disabled': false,
    'className': 'w-64',
  },
  render: args => (
    <Combobox items={CHECKS}>
      <ComboboxInput {...args} />
      <Options />
    </Combobox>
  ),
} satisfies Meta<typeof ComboboxInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = {
  render: args => (
    <Combobox items={CHECKS} defaultValue="Headers">
      <ComboboxInput {...args} />
      <Options />
    </Combobox>
  ),
};

// a button to clear the value, which shows once there is one
export const WithClear: Story = {
  args: { showClear: true },
  render: args => (
    <Combobox items={CHECKS} defaultValue="TLS">
      <ComboboxInput {...args} />
      <Options />
    </Combobox>
  ),
};

export const WithoutTrigger: Story = { args: { showTrigger: false } };

export const Disabled: Story = { args: { disabled: true } };

export const Groups: Story = {
  render: args => (
    <Combobox items={GROUPS}>
      <ComboboxInput {...args} />
      <ComboboxContent>
        <ComboboxEmpty>No checks found.</ComboboxEmpty>
        <ComboboxList>
          {(group: (typeof GROUPS)[number]) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
};

// several values, each a chip in the field
export const Multiple: Story = { render: () => <Chips /> };
