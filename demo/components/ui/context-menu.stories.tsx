import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  CopyIcon,
  DownloadIcon,
  PauseIcon,
  PencilIcon,
  RefreshCwIcon,
  Trash2Icon,
} from 'lucide-react';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;
const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
const SCAN_TYPES = [
  { value: 'pentest', label: 'Pentest (agent)' },
  { value: 'weekly', label: 'Weekly scan (active)' },
  { value: 'quick', label: 'Quick check (passive)' },
];

// the area that opens the menu, on a right click or a long press
const area = (text: string) => (
  <ContextMenuTrigger className="flex h-24 w-64 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
    {text}
  </ContextMenuTrigger>
);

// the menu opens at the pointer. side and align are props of the content, so the content is
// the component the controls edit
const meta = {
  title: 'Overlays/Context menu',
  component: ContextMenuContent,
  args: { side: 'right', align: 'start', className: 'w-48' },
  argTypes: {
    side: { control: 'select', options: SIDES },
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <ContextMenu>
      {area('Right-click example.com')}
      <ContextMenuContent {...args}>
        <ContextMenuItem onClick={() => {}}>
          <RefreshCwIcon /> Scan now
        </ContextMenuItem>
        <ContextMenuItem onClick={() => {}}>
          <PencilIcon /> Rename
        </ContextMenuItem>
        <ContextMenuItem onClick={() => {}}>
          <PauseIcon /> Pause
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" onClick={() => {}}>
          <Trash2Icon /> Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
} satisfies Meta<typeof ContextMenuContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabelsAndShortcuts: Story = {
  args: { className: 'w-56' },
  render: args => (
    <ContextMenu>
      {area('Right-click the report')}
      <ContextMenuContent {...args}>
        <ContextMenuGroup>
          <ContextMenuLabel>example.com</ContextMenuLabel>
          <ContextMenuItem onClick={() => {}}>
            <RefreshCwIcon /> Scan again
            <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={() => {}}>
            <CopyIcon /> Copy link
            <ContextMenuShortcut>⌘L</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>Export</ContextMenuLabel>
          <ContextMenuItem onClick={() => {}}>
            <DownloadIcon /> Download PDF
            <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

export const DisabledItem: Story = {
  render: args => (
    <ContextMenu>
      {area('Right-click the API key')}
      <ContextMenuContent {...args}>
        <ContextMenuItem onClick={() => {}}>
          <PencilIcon /> Rename
        </ContextMenuItem>
        <ContextMenuItem disabled>
          <CopyIcon /> Copy key
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" onClick={() => {}}>
          <Trash2Icon /> Revoke
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

export const CheckboxItems: Story = {
  render: args => (
    <ContextMenu>
      {area('Right-click the findings')}
      <ContextMenuContent {...args}>
        <ContextMenuGroup>
          <ContextMenuLabel>Show</ContextMenuLabel>
          {SEVERITIES.map(severity => (
            <ContextMenuCheckboxItem key={severity} defaultChecked={severity !== 'Low'}>
              {severity}
            </ContextMenuCheckboxItem>
          ))}
          <ContextMenuCheckboxItem disabled>Info</ContextMenuCheckboxItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

export const RadioItems: Story = {
  args: { className: 'w-56' },
  render: args => (
    <ContextMenu>
      {area('Right-click the schedule')}
      <ContextMenuContent {...args}>
        <ContextMenuGroup>
          <ContextMenuLabel>Run</ContextMenuLabel>
          <ContextMenuRadioGroup defaultValue="pentest">
            {SCAN_TYPES.map(type => (
              <ContextMenuRadioItem key={type.value} value={type.value}>
                {type.label}
              </ContextMenuRadioItem>
            ))}
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

export const Submenu: Story = {
  render: args => (
    <ContextMenu>
      {area('Right-click the report')}
      <ContextMenuContent {...args}>
        <ContextMenuItem onClick={() => {}}>
          <CopyIcon /> Copy link
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger className="gap-2">
            <DownloadIcon /> Download
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onClick={() => {}}>JSON</ContextMenuItem>
            <ContextMenuItem onClick={() => {}}>CSV</ContextMenuItem>
            <ContextMenuItem onClick={() => {}}>PDF report</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

// inset lines up items that have no icon with the ones that do
export const Inset: Story = {
  render: args => (
    <ContextMenu>
      {area('Right-click example.com')}
      <ContextMenuContent {...args}>
        <ContextMenuGroup>
          <ContextMenuLabel inset>example.com</ContextMenuLabel>
          <ContextMenuItem onClick={() => {}}>
            <RefreshCwIcon /> Rescan
          </ContextMenuItem>
          <ContextMenuItem inset onClick={() => {}}>
            Add a host
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger inset>Export</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onClick={() => {}}>JSON</ContextMenuItem>
              <ContextMenuItem onClick={() => {}}>PDF report</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

// the menu opens on the side of the pointer its content names
export const Sides: Story = {
  args: { className: 'w-40' },
  render: args => (
    <div className="grid grid-cols-2 gap-3">
      {SIDES.map(side => (
        <ContextMenu key={side}>
          <ContextMenuTrigger className="flex h-16 w-32 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            {side}
          </ContextMenuTrigger>
          <ContextMenuContent {...args} side={side}>
            <ContextMenuItem onClick={() => {}}>Scan now</ContextMenuItem>
            <ContextMenuItem onClick={() => {}}>Rename</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
    </div>
  ),
};
