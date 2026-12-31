import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ChevronDownIcon, MinusIcon, PlusIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';

/** Buttons joined into one control. */
const meta = {
  title: 'Actions and forms/Button group',
  component: ButtonGroup,
  args: { 'orientation': 'horizontal', 'aria-label': 'Edit' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: args => (
    <ButtonGroup {...args}>
      <Button variant="outline">Copy</Button>
      <Button variant="outline">Paste</Button>
      <Button variant="outline">Cut</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: 'vertical' } };

// a button and the menu button beside it: filled buttons need the separator between them
export const Split: Story = {
  render: args => (
    <ButtonGroup {...args} aria-label="Save">
      <Button>Save changes</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="More ways to save">
        <ChevronDownIcon />
      </Button>
    </ButtonGroup>
  ),
};

// text and a field join the group like a button does
export const WithTextAndInput: Story = {
  render: args => (
    <ButtonGroup {...args} aria-label="Reminder interval">
      <ButtonGroupText>Every</ButtonGroupText>
      <Input defaultValue="7" aria-label="Days" className="w-16" />
      <Button variant="outline" size="icon" aria-label="Less often">
        <MinusIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="More often">
        <PlusIcon />
      </Button>
    </ButtonGroup>
  ),
};

// groups nest, with a gap between them
export const Nested: Story = {
  render: args => (
    <ButtonGroup {...args} aria-label="Pages">
      <ButtonGroup>
        <Button variant="outline">1</Button>
        <Button variant="outline">2</Button>
        <Button variant="outline">3</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Previous</Button>
        <Button variant="outline">Next</Button>
      </ButtonGroup>
    </ButtonGroup>
  ),
};
