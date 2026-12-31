import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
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
const STATUSES = ['Open', 'In progress', 'In review', 'Done'];
const SCHEDULES = [
  { value: 'daily', label: 'Every day (at 9:00)' },
  { value: 'weekly', label: 'Every week (on Monday)' },
  { value: 'monthly', label: 'Every month (on the 1st)' },
];

// side and align are props of the content, so the content is the component the controls edit
/** A menu opened from a button. */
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
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Project actions
      </DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuItem onClick={() => {}}>
          <RefreshCwIcon /> Refresh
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
        render={<Button variant="ghost" size="icon" aria-label="Actions for Website redesign" />}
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
          <DropdownMenuLabel>Annual report</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => {}}>
            <RefreshCwIcon /> Refresh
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
      <DropdownMenuTrigger render={<Button variant="outline" />}>Statuses</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show</DropdownMenuLabel>
          {STATUSES.map(status => (
            <DropdownMenuCheckboxItem key={status} defaultChecked={status !== 'Done'}>
              {status}
            </DropdownMenuCheckboxItem>
          ))}
          <DropdownMenuCheckboxItem disabled>Archived</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const RadioItems: Story = {
  args: { className: 'w-56' },
  render: args => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Schedule</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Repeat</DropdownMenuLabel>
          <DropdownMenuRadioGroup defaultValue="daily">
            {SCHEDULES.map(schedule => (
              <DropdownMenuRadioItem key={schedule.value} value={schedule.value}>
                {schedule.label}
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
      <DropdownMenuTrigger render={<Button variant="outline" />}>Project</DropdownMenuTrigger>
      <DropdownMenuContent {...args}>
        <DropdownMenuGroup>
          <DropdownMenuLabel inset>Website redesign</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => {}}>
            <RefreshCwIcon /> Refresh
          </DropdownMenuItem>
          <DropdownMenuItem inset onClick={() => {}}>
            Add a member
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
