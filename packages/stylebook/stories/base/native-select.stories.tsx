import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '@/components/ui/native-select';

const SIZES = ['default', 'sm'] as const;

const FRUITS = ['Apple', 'Banana', 'Blueberry', 'Grapes', 'Mango', 'Pineapple'];

const FOOD_GROUPS = [
  { label: 'Fruit', foods: ['Apple', 'Banana'] },
  { label: 'Vegetables', foods: ['Broccoli', 'Carrot', 'Courgette'] },
  { label: 'Meat', foods: ['Beef', 'Chicken'] },
  { label: 'Dairy', foods: ['Butter', 'Cheese', 'Yoghurt'] },
];

/** The browser's own select, styled to match the other inputs. */
const meta = {
  title: 'Actions and forms/Native select',
  component: NativeSelect,
  args: {
    'size': 'default',
    'disabled': false,
    'aria-label': 'Fruit',
    'defaultValue': 'Apple',
    'children': FRUITS.map(fruit => (
      <NativeSelectOption key={fruit} value={fruit}>
        {fruit}
      </NativeSelectOption>
    )),
  },
  argTypes: {
    size: { control: 'select', options: SIZES },
    children: { control: false },
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: 'sm' } };

export const Disabled: Story = { args: { disabled: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };

// an empty first option stands in for a placeholder
export const WithPlaceholder: Story = {
  args: {
    defaultValue: '',
    children: [
      <NativeSelectOption key="" value="" disabled>
        Select a fruit
      </NativeSelectOption>,
      ...FRUITS.map(fruit => (
        <NativeSelectOption key={fruit} value={fruit}>
          {fruit}
        </NativeSelectOption>
      )),
    ],
  },
};

export const WithGroups: Story = {
  args: {
    children: FOOD_GROUPS.map(group => (
      <NativeSelectOptGroup key={group.label} label={group.label}>
        {group.foods.map(food => (
          <NativeSelectOption key={food} value={food} disabled={food === 'Yoghurt'}>
            {food}
          </NativeSelectOption>
        ))}
      </NativeSelectOptGroup>
    )),
  },
};

// the wrapper takes the className, so a width goes there
export const FullWidth: Story = {
  args: { className: 'w-full' },
  decorators: [
    Story => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
};
