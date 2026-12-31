import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { BellIcon, FileTextIcon, FolderIcon } from 'lucide-react';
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
    icon: FolderIcon,
    title: 'Projects',
    href: '/product/projects',
    description: 'A board for every project, and a timeline for each team.',
  },
  {
    icon: FileTextIcon,
    title: 'Reports',
    href: '/product/reports',
    description: 'The progress of each week, on one page.',
  },
  {
    icon: BellIcon,
    title: 'Alerts',
    href: '/product/alerts',
    description: 'An email when a task is past its date.',
  },
];

const RESOURCES = [
  { title: 'Documentation', href: '/resources/docs' },
  { title: 'Getting started', href: '/resources/start' },
  { title: 'Guides', href: '/resources/guides' },
  { title: 'Templates', href: '/resources/templates' },
  { title: 'Changelog', href: '/resources/changelog' },
  { title: 'Help center', href: '/resources/help' },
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

const resources = (
  <ul className="grid w-80 grid-cols-2 gap-1">
    {RESOURCES.map(resource => (
      <li key={resource.title}>
        <NavigationMenuLink href={resource.href}>{resource.title}</NavigationMenuLink>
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
    <NavigationMenuItem value="resources">
      <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
      <NavigationMenuContent>{resources}</NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/pricing" className={navigationMenuTriggerStyle()}>
        Pricing
      </NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
);

// a panel opens under a trigger on hover or a press, and one popup moves between the panels
/** A site's main links, some opening a panel of more links. */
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
          <NavigationMenuLink href="/projects" active className={navigationMenuTriggerStyle()}>
            Projects
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/tasks" className={navigationMenuTriggerStyle()}>
            Tasks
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
          <NavigationMenuTrigger disabled>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>{resources}</NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};
