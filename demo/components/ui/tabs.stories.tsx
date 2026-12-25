import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { FileTextIcon, GlobeIcon, ShieldCheckIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const VARIANTS = ['default', 'line'] as const;

const TABS = [
  {
    value: 'findings',
    label: 'Findings',
    icon: GlobeIcon,
    panel: 'example.com has 7 findings across 5 severities.',
  },
  {
    value: 'report',
    label: 'Report',
    icon: FileTextIcon,
    panel: 'Grade C, from the pentest on 14 December.',
  },
  {
    value: 'certificate',
    label: 'TLS certificate',
    icon: ShieldCheckIcon,
    panel: 'The certificate is valid for another 212 days.',
  },
];

// the stock tabs lay themselves out through data-horizontal: and data-vertical: classes, which
// the site does not define, so a caller sets the layout without the variant (as these stories
// do): the column, the line variant's underline and the vertical list
const LINE_UNDERLINE = 'after:inset-x-0 after:-bottom-1 after:h-0.5';
const VERTICAL_LINE = 'after:inset-y-0 after:-right-1 after:w-0.5';

const panels = TABS.map(tab => (
  <TabsContent key={tab.value} value={tab.value} className="p-1 text-muted-foreground">
    {tab.panel}
  </TabsContent>
));

// the variant is a prop of the list, so the list is the component the controls edit
const meta = {
  title: 'Navigation/Tabs',
  component: TabsList,
  args: { variant: 'default' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
  },
  render: args => (
    <Tabs defaultValue="findings" className="w-96 flex-col">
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
    <Tabs defaultValue="findings" className="w-96 flex-col">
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
    <Tabs defaultValue="findings" className="w-96 flex-col">
      <TabsList {...args}>
        {TABS.map(tab => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            disabled={tab.value === 'certificate'}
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
    <Tabs defaultValue="findings" orientation="vertical" className="w-96">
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
