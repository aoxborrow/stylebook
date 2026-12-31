import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const SIZES = ['default', 'sm'] as const;

// the root takes the items too, so the trigger shows a value's label
const FRUITS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'blueberry', label: 'Blueberry' },
  { value: 'pineapple', label: 'Pineapple' },
];

const FOOD_GROUPS = [
  { label: 'Fruits', foods: ['Apple', 'Banana'] },
  { label: 'Vegetables', foods: ['Broccoli', 'Carrot', 'Leek'] },
  { label: 'Meat', foods: ['Beef', 'Chicken'] },
];

const fruitItems = FRUITS.map(fruit => (
  <SelectItem key={fruit.value} value={fruit.value}>
    {fruit.label}
  </SelectItem>
));

// every story is closed: click its trigger to open the list
/** A button that opens a list of options to choose one from. */
const meta = {
  title: 'Actions and forms/Select',
  component: Select,
  args: { disabled: false, items: FRUITS },
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-64" aria-label="Fruit">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>{fruitItems}</SelectGroup>
      </SelectContent>
    </Select>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

// nothing chosen, so the trigger shows the placeholder
export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: 'apple' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'apple' } };

export const Invalid: Story = {
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-64" aria-label="Fruit" aria-invalid>
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>{fruitItems}</SelectGroup>
      </SelectContent>
    </Select>
  ),
};

export const Sizes: Story = {
  args: { defaultValue: 'banana' },
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map(size => (
        <Select key={size} {...args}>
          <SelectTrigger size={size} aria-label={`Fruit, ${size}`}>
            <SelectValue placeholder="Select a fruit" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>{fruitItems}</SelectGroup>
          </SelectContent>
        </Select>
      ))}
    </div>
  ),
};

// groups with their labels, a separator between them and an item that can't be chosen
export const Groups: Story = {
  args: { items: undefined, defaultValue: 'Apple' },
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-40" aria-label="Food">
        <SelectValue placeholder="Food" />
      </SelectTrigger>
      <SelectContent>
        {FOOD_GROUPS.flatMap((group, index) => [
          index > 0 && <SelectSeparator key={`${group.label}-separator`} />,
          <SelectGroup key={group.label}>
            <SelectLabel>{group.label}</SelectLabel>
            {group.foods.map(food => (
              <SelectItem key={food} value={food} disabled={food === 'Carrot'}>
                {food}
              </SelectItem>
            ))}
          </SelectGroup>,
        ])}
      </SelectContent>
    </Select>
  ),
};

// the list under the trigger at its start edge, rather than over it with the chosen item aligned
export const BelowTrigger: Story = {
  args: { defaultValue: 'blueberry' },
  render: args => (
    <Select {...args}>
      <SelectTrigger className="w-64" aria-label="Fruit">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        <SelectGroup>{fruitItems}</SelectGroup>
      </SelectContent>
    </Select>
  ),
};
