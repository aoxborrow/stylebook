import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ChevronRightIcon, GlobeIcon, MailIcon, ShieldCheckIcon } from 'lucide-react';
import { Link } from '../link';
import { Button } from '@/components/ui/button';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item';

const VARIANTS = ['default', 'outline', 'muted'] as const;
const SIZES = ['default', 'sm', 'xs'] as const;

const SETTINGS = [
  { icon: GlobeIcon, title: 'Language and region', description: 'English (United States)' },
  {
    icon: MailIcon,
    title: 'Email notifications',
    description: 'A summary of new messages each day',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Two-step sign-in',
    description: 'A code from your phone as well',
  },
];

/** A row with media, a title, a description and actions. */
const meta = {
  title: 'Data display/Item',
  component: Item,
  args: { variant: 'default', size: 'default', className: 'w-96' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'select', options: SIZES },
  },
  render: args => (
    <Item {...args}>
      <ItemMedia variant="icon">
        <GlobeIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Language and region</ItemTitle>
        <ItemDescription>English (United States)</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm" onClick={() => {}}>
          Open
        </Button>
      </ItemActions>
    </Item>
  ),
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Outline: Story = { args: { variant: 'outline' } };

export const Muted: Story = { args: { variant: 'muted' } };

export const Small: Story = { args: { variant: 'outline', size: 'sm' } };

export const ExtraSmall: Story = { args: { variant: 'outline', size: 'xs' } };

export const TitleOnly: Story = {
  args: { variant: 'outline' },
  render: args => (
    <Item {...args}>
      <ItemContent>
        <ItemTitle>Website redesign</ItemTitle>
      </ItemContent>
    </Item>
  ),
};

// the whole item as a link, which gives it the hover fill, ending in a chevron
export const AsLink: Story = {
  args: { variant: 'outline' },
  render: args => (
    <Item {...args} render={<Link href="/" />}>
      <ItemContent>
        <ItemTitle>Getting started</ItemTitle>
        <ItemDescription>How to set up a project and invite a team</ItemDescription>
      </ItemContent>
      <ItemActions>
        <ChevronRightIcon className="size-4" />
      </ItemActions>
    </Item>
  ),
};

// the three media variants, which are a bare element, an icon and an image box
export const Media: Story = {
  args: { variant: 'outline' },
  render: args => (
    <ItemGroup className="w-96">
      <Item {...args}>
        <ItemMedia>
          <span className="font-mono text-xs text-muted-foreground">PDF</span>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Default media</ItemTitle>
          <ItemDescription>annual-report.pdf</ItemDescription>
        </ItemContent>
      </Item>
      <Item {...args}>
        <ItemMedia variant="icon">
          <MailIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Icon media</ItemTitle>
          <ItemDescription>annual-report.pdf</ItemDescription>
        </ItemContent>
      </Item>
      <Item {...args}>
        <ItemMedia variant="image">
          <span className="flex size-full items-center justify-center bg-muted font-semibold">
            A
          </span>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Image media</ItemTitle>
          <ItemDescription>annual-report.pdf</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
};

export const WithHeaderAndFooter: Story = {
  args: { variant: 'outline' },
  render: args => (
    <Item {...args}>
      <ItemHeader>
        <span className="font-mono text-xs text-muted-foreground">INV-1042</span>
        <span className="text-xs text-muted-foreground">Paid</span>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>Pro plan, yearly</ItemTitle>
        <ItemDescription>Billed to Acme Inc. on 14 December</ItemDescription>
      </ItemContent>
      <ItemFooter>
        <span className="text-xs text-muted-foreground">billing@example.com</span>
        <span className="text-xs text-muted-foreground">$250.00</span>
      </ItemFooter>
    </Item>
  ),
};

export const Group: Story = {
  render: args => (
    <ItemGroup className="w-96">
      {SETTINGS.map(setting => (
        <Item key={setting.title} {...args}>
          <ItemMedia variant="icon">
            <setting.icon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{setting.title}</ItemTitle>
            <ItemDescription>{setting.description}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  ),
};

// the stock separator gets its height from a class the demo does not define, so the caller
// gives it one
export const GroupWithSeparators: Story = {
  render: args => (
    <ItemGroup className="w-96 gap-0">
      {SETTINGS.map((setting, index) => [
        index > 0 ? <ItemSeparator key={`${setting.title}-rule`} className="h-px w-full" /> : null,
        <Item key={setting.title} {...args}>
          <ItemMedia variant="icon">
            <setting.icon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{setting.title}</ItemTitle>
            <ItemDescription>{setting.description}</ItemDescription>
          </ItemContent>
        </Item>,
      ])}
    </ItemGroup>
  ),
};

export const AllVariants: Story = {
  render: args => (
    <div className="grid grid-cols-[auto_repeat(3,minmax(0,16rem))] items-center gap-3">
      {VARIANTS.map(variant =>
        [
          <span key={variant} className="text-xs text-muted-foreground">
            {variant}
          </span>,
          ...SIZES.map(size => (
            <Item key={`${variant}-${size}`} {...args} variant={variant} size={size} className="">
              <ItemMedia variant="icon">
                <GlobeIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Language</ItemTitle>
                <ItemDescription>{size}</ItemDescription>
              </ItemContent>
            </Item>
          )),
        ].flat()
      )}
    </div>
  ),
};
