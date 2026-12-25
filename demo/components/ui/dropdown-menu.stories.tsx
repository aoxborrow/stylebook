import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  CopyIcon,
  DownloadIcon,
  EllipsisIcon,
  PauseIcon,
  PencilIcon,
  RefreshCwIcon,
  Trash2Icon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;
const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
const SCAN_TYPES = [
  { value: 'pentest', label: 'Pentest (agent)' },
  { value: 'weekly', label: 'Weekly scan (active)' },
  { value: 'quick', label: 'Quick check (passive)' },
];

// side and align are props of the content, so the content is the component the controls edit
const meta = {
  title: 'Overlays/Dropdown menu',
  component: DropdownMenuContent,
  args: { side: 'bottom', align: 'start', className: 'w-48' },
  argTypes: {
    side: { control: 'select', options: SIDES },
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Site actions</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuItem onClick={() => {}}>
          <RefreshCwIcon /> Scan now
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => {}}>
          <PencilIcon /> Rename
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => {}}>
          <PauseIcon /> Pause
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => {}}>
          <Trash2Icon /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
} satisfies Meta<typeof DropdownMenuContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// an icon button as the trigger, with the menu under its end edge
export const IconTrigger: Story = {
  args: { align: 'end', className: 'w-auto min-w-36' },
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" aria-label="Actions for example.com" />}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuItem onClick={() => {}}>
          <PencilIcon /> Rename
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => {}}>
          <Trash2Icon /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const WithLabelsAndShortcuts: Story = {
  args: { className: 'w-56' },
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Report</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>example.com</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => {}}>
            <RefreshCwIcon /> Scan again
            <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => {}}>
            <CopyIcon /> Copy link
            <DropdownMenuShortcut>⌘L</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Export</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => {}}>
            <DownloadIcon /> Download PDF
            <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const DisabledItem: Story = {
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>API key</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuItem onClick={() => {}}>
          <PencilIcon /> Rename
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <CopyIcon /> Copy key
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => {}}>
          <Trash2Icon /> Revoke
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const CheckboxItems: Story = {
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Severities</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show</DropdownMenuLabel>
          {SEVERITIES.map(severity => (
            <DropdownMenuCheckboxItem key={severity} defaultChecked={severity !== 'Low'}>
              {severity}
            </DropdownMenuCheckboxItem>
          ))}
          <DropdownMenuCheckboxItem disabled>Info</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const RadioItems: Story = {
  args: { className: 'w-56' },
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Scan type</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Run</DropdownMenuLabel>
          <DropdownMenuRadioGroup defaultValue="pentest">
            {SCAN_TYPES.map(type => (
              <DropdownMenuRadioItem key={type.value} value={type.value}>
                {type.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const Submenu: Story = {
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Export</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuItem onClick={() => {}}>
          <CopyIcon /> Copy link
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <DownloadIcon /> Download
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onClick={() => {}}>JSON</DropdownMenuItem>
            <DropdownMenuItem onClick={() => {}}>CSV</DropdownMenuItem>
            <DropdownMenuItem onClick={() => {}}>PDF report</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

// inset lines up items that have no icon with the ones that do
export const Inset: Story = {
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Site</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuGroup>
          <DropdownMenuLabel inset>example.com</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => {}}>
            <RefreshCwIcon /> Rescan
          </DropdownMenuItem>
          <DropdownMenuItem inset onClick={() => {}}>
            Add a host
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger inset>Export</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onClick={() => {}}>JSON</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {}}>PDF report</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
