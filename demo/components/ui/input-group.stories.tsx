import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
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

const meta = {
  title: 'Actions and forms/Input group',
  component: InputGroup,
  args: { className: 'w-80' },
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput placeholder="example.com" aria-label="Site" />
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
      <InputGroupInput type="number" defaultValue="5" aria-label="Request rate" />
      <InputGroupAddon align="inline-end">
        <InputGroupText>requests a second</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const BothSides: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput defaultValue="example.com/.well-known/security.txt" aria-label="URL" />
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
      <InputGroupInput placeholder="api.example.com" aria-label="Host" />
      <InputGroupAddon align="block-start">
        <InputGroupText>Extra host</InputGroupText>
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
        defaultValue={'example.com\nshop.example.com\nexample.org'}
        aria-label="Sites"
        rows={4}
      />
      <InputGroupAddon align="block-end">
        <InputGroupText>3 of 10 sites</InputGroupText>
        <InputGroupButton size="sm" variant="default" className="ml-auto" onClick={() => {}}>
          Add sites
          <ArrowRightIcon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const WithButton: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput placeholder="example.com" aria-label="Site" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="secondary" onClick={() => {}}>
          Scan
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
              <InputGroupButton size={size} aria-label="Scan" onClick={() => {}}>
                <SearchIcon />
              </InputGroupButton>
            ) : (
              <InputGroupButton size={size} onClick={() => {}}>
                <SearchIcon />
                Scan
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
      <InputGroupInput placeholder="example.com" aria-label="Site" disabled />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <InputGroupButton disabled onClick={() => {}}>
          Scan
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};

export const Invalid: Story = {
  render: args => (
    <InputGroup {...args}>
      <InputGroupInput defaultValue="example..com" aria-label="Site" aria-invalid />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
    </InputGroup>
  ),
};
