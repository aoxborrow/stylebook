import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { BellIcon, LockIcon, UserIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const VARIANTS = ['default', 'line'] as const;

const TABS = [
  {
    value: 'account',
    label: 'Account',
    icon: UserIcon,
    panel: 'Make changes to your account here.',
  },
  {
    value: 'password',
    label: 'Password',
    icon: LockIcon,
    panel: 'Change your password here.',
  },
  {
    value: 'notifications',
    label: 'Notifications',
    icon: BellIcon,
    panel: 'Choose what you are notified about here.',
  },
];

// the stock tabs lay themselves out through data-horizontal: and data-vertical: classes, which
// this demo does not define, so a caller sets the layout without the variant (as these stories
// do): the column, the line variant's underline and the vertical list
const LINE_UNDERLINE = 'after:inset-x-0 after:-bottom-1 after:h-0.5';
const VERTICAL_LINE = 'after:inset-y-0 after:-right-1 after:w-0.5';

const panels = TABS.map(tab => (
  <TabsContent key={tab.value} value={tab.value} className="p-1 text-muted-foreground">
    {tab.panel}
  </TabsContent>
));

// the variant is a prop of the list, so the list is the component the controls edit
/** Panels of content that share one place, switched by a row of tabs. */
const meta = {
  title: 'Navigation/Tabs',
  component: TabsList,
  args: { variant: 'default' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
  },
  render: args => (
    <Tabs defaultValue="account" className="w-96 flex-col">
      <TabsList {...args}>
        {TABS.map(tab => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className={args.variant === 'line' ? LINE_UNDERLINE : undefined}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {panels}
    </Tabs>
  ),
} satisfies Meta<typeof TabsList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Line: Story = { args: { variant: 'line' } };

export const FullWidth: Story = { args: { className: 'w-full' } };

export const WithIcons: Story = {
  render: args => (
    <Tabs defaultValue="account" className="w-96 flex-col">
      <TabsList {...args}>
        {TABS.map(tab => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className={args.variant === 'line' ? LINE_UNDERLINE : undefined}
          >
            <tab.icon data-icon="inline-start" />
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {panels}
    </Tabs>
  ),
};

export const DisabledTab: Story = {
  render: args => (
    <Tabs defaultValue="account" className="w-96 flex-col">
      <TabsList {...args}>
        {TABS.map(tab => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            disabled={tab.value === 'notifications'}
            className={args.variant === 'line' ? LINE_UNDERLINE : undefined}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {panels}
    </Tabs>
  ),
};

export const Vertical: Story = {
  render: args => (
    <Tabs defaultValue="account" orientation="vertical" className="w-96">
      <TabsList {...args} className="h-fit flex-col">
        {TABS.map(tab => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className={`w-full justify-start ${args.variant === 'line' ? VERTICAL_LINE : ''}`}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {panels}
    </Tabs>
  ),
};

export const VerticalLine: Story = {
  args: { variant: 'line' },
  render: Vertical.render,
};
