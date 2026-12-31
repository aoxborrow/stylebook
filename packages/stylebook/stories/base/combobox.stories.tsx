import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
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

const FRAMEWORKS = [
  'Astro',
  'Eleventy',
  'Gatsby',
  'Next.js',
  'Nuxt.js',
  'Remix',
  'SolidStart',
  'SvelteKit',
  'Vite',
];

const GROUPS = [
  { value: 'React', items: ['Next.js', 'Remix'] },
  { value: 'Static sites', items: ['Astro', 'Eleventy'] },
  { value: 'Vue and Svelte', items: ['Nuxt.js', 'SvelteKit'] },
];

function Options() {
  return (
    <ComboboxContent>
      <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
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
    <Combobox items={FRAMEWORKS} multiple defaultValue={['Next.js', 'SvelteKit']}>
      <ComboboxChips ref={anchor} className="w-72">
        <ComboboxValue>
          {(values: string[]) => (
            <>
              {values.map(value => (
                <ComboboxChip key={value}>{value}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Frameworks" />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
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
/** A text field that filters a list of options as you type. */
const meta = {
  title: 'Actions and forms/Combobox',
  component: ComboboxInput,
  args: {
    'placeholder': 'Select a framework',
    'aria-label': 'Framework',
    'showTrigger': true,
    'showClear': false,
    'disabled': false,
    'className': 'w-64',
  },
  render: args => (
    <Combobox items={FRAMEWORKS}>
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
    <Combobox items={FRAMEWORKS} defaultValue="Next.js">
      <ComboboxInput {...args} />
      <Options />
    </Combobox>
  ),
};

// a button to clear the value, which shows once there is one
export const WithClear: Story = {
  args: { showClear: true },
  render: args => (
    <Combobox items={FRAMEWORKS} defaultValue="Remix">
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
        <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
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
