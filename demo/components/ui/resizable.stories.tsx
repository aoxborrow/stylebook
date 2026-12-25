import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

const ORIENTATIONS = ['horizontal', 'vertical'] as const;

const pane = (text: string) => (
  <div className="flex h-full items-center justify-center p-3 text-sm">{text}</div>
);

// a group fills its parent, so each story gives it a box. A size is a share of the group
// ("35%"); a bare number would be pixels
const meta = {
  title: 'Layout/Resizable',
  component: ResizablePanelGroup,
  args: { orientation: 'horizontal', disabled: false, className: 'rounded-lg border' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ORIENTATIONS },
  },
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="35%">{pane('Findings')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="65%">{pane('Proof')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
} satisfies Meta<typeof ResizablePanelGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="40%">{pane('Request')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="60%">{pane('Response')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

// a grip drawn on the handle
export const WithHandle: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="35%">{pane('Findings')}</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="65%">{pane('Proof')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

export const ThreePanels: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="25%">{pane('Sites')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="35%">{pane('Findings')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="40%">{pane('Proof')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

// a group inside a panel, split the other way
export const Nested: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="35%">{pane('Findings')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="65%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="40%">{pane('Request')}</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize="60%">{pane('Response')}</ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

// the first panel stays between a quarter and a half of the group
export const MinAndMaxSize: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="35%" minSize="25%" maxSize="50%">
          {pane('25% to 50%')}
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="65%">{pane('Proof')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

// dragged below its smallest size, the first panel closes to a strip
export const Collapsible: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="35%" minSize="25%" collapsible collapsedSize="6%">
          {pane('Findings')}
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="65%">{pane('Proof')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
