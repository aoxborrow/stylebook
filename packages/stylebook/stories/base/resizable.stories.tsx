import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

const ORIENTATIONS = ['horizontal', 'vertical'] as const;

const pane = (text: string) => (
  <div className="flex h-full items-center justify-center p-3 text-sm">{text}</div>
);

// a group fills its parent, so each story gives it a box. A size is a share of the group
// ("35%"); a bare number would be pixels
/** Panels side by side with handles to drag between them. */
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
        <ResizablePanel defaultSize="35%">{pane('Files')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="65%">{pane('Preview')}</ResizablePanel>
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
        <ResizablePanel defaultSize="40%">{pane('Editor')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="60%">{pane('Terminal')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

// a grip drawn on the handle
export const WithHandle: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="35%">{pane('Files')}</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="65%">{pane('Preview')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

export const ThreePanels: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="25%">{pane('Folders')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="35%">{pane('Files')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="40%">{pane('Preview')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

// a group inside a panel, split the other way
export const Nested: Story = {
  render: args => (
    <div className="h-48 w-96">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="35%">{pane('Files')}</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="65%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="40%">{pane('Editor')}</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize="60%">{pane('Terminal')}</ResizablePanel>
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
        <ResizablePanel defaultSize="65%">{pane('Preview')}</ResizablePanel>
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
          {pane('Files')}
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="65%">{pane('Preview')}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
