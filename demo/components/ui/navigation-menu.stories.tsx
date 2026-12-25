import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { BellIcon, FileTextIcon, RadarIcon } from 'lucide-react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';

const ALIGNS = ['start', 'center', 'end'] as const;

const PRODUCT = [
  {
    icon: RadarIcon,
    title: 'Scans',
    href: '/product/scans',
    description: 'A weekly scan of every site, and a pentest each month.',
  },
  {
    icon: FileTextIcon,
    title: 'Reports',
    href: '/product/reports',
    description: 'Each finding with its proof and its fix.',
  },
  {
    icon: BellIcon,
    title: 'Alerts',
    href: '/product/alerts',
    description: 'An email when a new flaw affects a site.',
  },
];

const CHECKS = [
  { title: 'TLS certificate', href: '/checks/tls' },
  { title: 'Security headers', href: '/checks/headers' },
  { title: 'Open ports', href: '/checks/ports' },
  { title: 'Exposed files', href: '/checks/files' },
  { title: 'Login limit', href: '/checks/login' },
  { title: 'Known flaws', href: '/checks/flaws' },
];

const product = (
  <ul className="grid w-72 gap-1">
    {PRODUCT.map(page => (
      <li key={page.title}>
        <NavigationMenuLink href={page.href}>
          <div className="flex flex-col gap-1">
            <div className="leading-none font-medium">{page.title}</div>
            <div className="text-muted-foreground">{page.description}</div>
          </div>
        </NavigationMenuLink>
      </li>
    ))}
  </ul>
);

const checks = (
  <ul className="grid w-80 grid-cols-2 gap-1">
    {CHECKS.map(check => (
      <li key={check.title}>
        <NavigationMenuLink href={check.href}>{check.title}</NavigationMenuLink>
      </li>
    ))}
  </ul>
);

const items = (
  <NavigationMenuList>
    <NavigationMenuItem value="product">
      <NavigationMenuTrigger>Product</NavigationMenuTrigger>
      <NavigationMenuContent>{product}</NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem value="checks">
      <NavigationMenuTrigger>Checks</NavigationMenuTrigger>
      <NavigationMenuContent>{checks}</NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/pricing" className={navigationMenuTriggerStyle()}>
        Pricing
      </NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
);

// a panel opens under a trigger on hover or a press, and one popup moves between the panels
const meta = {
  title: 'Navigation/Navigation menu',
  component: NavigationMenu,
  args: { align: 'start' },
  argTypes: {
    align: { control: 'select', options: ALIGNS },
  },
  render: args => <NavigationMenu {...args}>{items}</NavigationMenu>,
} satisfies Meta<typeof NavigationMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the first panel open from the start, in a box with room for it
export const Open: Story = {
  args: { defaultValue: 'product' },
  render: args => (
    <div className="h-72 w-80">
      <NavigationMenu {...args}>{items}</NavigationMenu>
    </div>
  ),
};

// the popup lines up with the middle of its trigger
export const AlignCenter: Story = { args: { align: 'center' } };

export const AlignEnd: Story = { args: { align: 'end' } };

// links with no panels, styled as the triggers are. The open page's link is active, which
// sets aria-current. It draws no differently: the stock style looks for data-active="true",
// and Base UI writes data-active with no value
export const LinksOnly: Story = {
  render: args => (
    <NavigationMenu {...args}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink href="/sites" active className={navigationMenuTriggerStyle()}>
            Sites
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/findings" className={navigationMenuTriggerStyle()}>
            Findings
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/reports" className={navigationMenuTriggerStyle()}>
            Reports
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};

export const WithIcons: Story = {
  render: args => (
    <NavigationMenu {...args}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-40 gap-1">
              {PRODUCT.map(page => (
                <li key={page.title}>
                  <NavigationMenuLink href={page.href}>
                    <page.icon /> {page.title}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};

export const DisabledTrigger: Story = {
  render: args => (
    <NavigationMenu {...args}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>{product}</NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger disabled>Checks</NavigationMenuTrigger>
          <NavigationMenuContent>{checks}</NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};
