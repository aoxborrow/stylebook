import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ArrowRightIcon, CopyIcon, GlobeIcon, SearchIcon, XIcon } from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';

const BUTTON_SIZES = ['xs', 'sm', 'icon-xs', 'icon-sm'] as const;

/** An input with icons, text or buttons attached to its sides. */
const meta = {
  title: 'Actions and forms/Input group',
  component: InputGroup,
  args: { className: 'w-80' },
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput placeholder="Search..." aria-label="Search" />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
    </InputGroup>
  ),
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

// an addon at the start of the line, the default place
export const Default: Story = {};

export const InlineEnd: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput type="number" defaultValue="25" aria-label="Page size" />
      <InputGroupAddon align="inline-end">
        <InputGroupText>items on a page</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const BothSides: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput defaultValue="example.com/docs/getting-started" aria-label="URL" />
      <InputGroupAddon>
        <GlobeIcon />
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" aria-label="Copy" onClick={() => {}}>
          <CopyIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

// an addon above the input
export const BlockStart: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput placeholder="billing@example.com" aria-label="Email" />
      <InputGroupAddon align="block-start">
        <InputGroupText>Billing email</InputGroupText>
        <InputGroupButton size="icon-xs" className="ml-auto" aria-label="Clear" onClick={() => {}}>
          <XIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

// a textarea with an addon under it
export const BlockEnd: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupTextarea
        defaultValue={'olivia@example.com\njackson@example.com\nsofia@example.com'}
        aria-label="Emails"
        rows={4}
      />
      <InputGroupAddon align="block-end">
        <InputGroupText>3 of 10 invites</InputGroupText>
        <InputGroupButton size="sm" variant="default" className="ml-auto" onClick={() => {}}>
          Send invites
          <ArrowRightIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const WithButton: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput placeholder="Type to search..." aria-label="Search" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="secondary" onClick={() => {}}>
          Search
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const ButtonSizes: Story = {
  render: args => (
    <div className="grid gap-3">
      {BUTTON_SIZES.map(size => (
        <InputGroup key={size} {...args}>
          <InputGroupInput placeholder={size} aria-label={size} />
          <InputGroupAddon align="inline-end">
            {size.startsWith('icon') ? (
              <InputGroupButton size={size} aria-label="Search" onClick={() => {}}>
                <SearchIcon />
              </InputGroupButton>
            ) : (
              <InputGroupButton size={size} onClick={() => {}}>
                <SearchIcon />
                Search
              </InputGroupButton>
            )}
          </InputGroupAddon>
        </InputGroup>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: args => (
    <InputGroup {...args} data-disabled="true">
      <InputGroupInput placeholder="Search..." aria-label="Search" disabled />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <InputGroupButton disabled onClick={() => {}}>
          Search
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const Invalid: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput defaultValue="example..com" aria-label="Domain" aria-invalid />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
    </InputGroup>
  ),
};
