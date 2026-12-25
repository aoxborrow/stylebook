import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { ChevronRightIcon, GlobeIcon, MailIcon, ShieldCheckIcon } from 'lucide-react';
import { Link } from '@/lib/link';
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

const SCANS = [
  { icon: GlobeIcon, title: 'Weekly scan', description: 'Every check, without the agent' },
  { icon: MailIcon, title: 'Daily alerts', description: 'An email when a new flaw affects a site' },
  { icon: ShieldCheckIcon, title: 'Fix check', description: 'The one check behind a finding' },
];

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
        <ItemTitle>Weekly scan</ItemTitle>
        <ItemDescription>Every check, without the agent</ItemDescription>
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
        <ItemTitle>example.com</ItemTitle>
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
        <ItemTitle>Severity levels</ItemTitle>
        <ItemDescription>What each level means and when to fix it</ItemDescription>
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
          <span className="font-mono text-xs text-muted-foreground">GET</span>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Default media</ItemTitle>
          <ItemDescription>/site-backup.zip</ItemDescription>
        </ItemContent>
      </Item>
      <Item {...args}>
        <ItemMedia variant="icon">
          <MailIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Icon media</ItemTitle>
          <ItemDescription>/site-backup.zip</ItemDescription>
        </ItemContent>
      </Item>
      <Item {...args}>
        <ItemMedia variant="image">
          <span className="flex size-full items-center justify-center bg-muted font-semibold">
            E
          </span>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Image media</ItemTitle>
          <ItemDescription>/site-backup.zip</ItemDescription>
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
        <span className="font-mono text-xs text-muted-foreground">High</span>
        <span className="text-xs text-muted-foreground">Proven</span>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>Exposed backup file</ItemTitle>
        <ItemDescription>GET /downloads/site-backup.zip HTTP/1.1</ItemDescription>
      </ItemContent>
      <ItemFooter>
        <span className="text-xs text-muted-foreground">www.example.com</span>
        <span className="text-xs text-muted-foreground">200 OK</span>
      </ItemFooter>
    </Item>
  ),
};

export const Group: Story = {
  render: args => (
    <ItemGroup className="w-96">
      {SCANS.map(scan => (
        <Item key={scan.title} {...args}>
          <ItemMedia variant="icon">
            <scan.icon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{scan.title}</ItemTitle>
            <ItemDescription>{scan.description}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  ),
};

// the stock separator gets its height from a class the site does not define, so the caller
// gives it one
export const GroupWithSeparators: Story = {
  render: args => (
    <ItemGroup className="w-96 gap-0">
      {SCANS.map((scan, index) => [
        index > 0 ? <ItemSeparator key={`${scan.title}-rule`} className="h-px w-full" /> : null,
        <Item key={scan.title} {...args}>
          <ItemMedia variant="icon">
            <scan.icon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{scan.title}</ItemTitle>
            <ItemDescription>{scan.description}</ItemDescription>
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
                <ItemTitle>example.com</ItemTitle>
                <ItemDescription>{size}</ItemDescription>
              </ItemContent>
            </Item>
          )),
        ].flat()
      )}
    </div>
  ),
};
