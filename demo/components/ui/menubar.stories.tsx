import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { DownloadIcon, PencilIcon, RefreshCwIcon, Trash2Icon } from 'lucide-react';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@/components/ui/menubar';

const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
const SCAN_TYPES = [
  { value: 'pentest', label: 'Pentest (agent)' },
  { value: 'weekly', label: 'Weekly scan (active)' },
  { value: 'quick', label: 'Quick check (passive)' },
];

const siteMenu = (open = false) => (
  <MenubarMenu defaultOpen={open}>
    <MenubarTrigger>Site</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onClick={() => {}}>Add a site</MenubarItem>
      <MenubarItem onClick={() => {}}>Rename</MenubarItem>
      <MenubarItem onClick={() => {}}>Pause</MenubarItem>
      <MenubarSeparator />
      <MenubarItem variant="destructive" onClick={() => {}}>
        Delete
      </MenubarItem>
    </MenubarContent>
  </MenubarMenu>
);

const scanMenu = (
  <MenubarMenu>
    <MenubarTrigger>Scan</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onClick={() => {}}>Scan now</MenubarItem>
      <MenubarItem onClick={() => {}}>Change the schedule</MenubarItem>
      <MenubarItem disabled>Stop the scan</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
);

const reportMenu = (
  <MenubarMenu>
    <MenubarTrigger>Report</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onClick={() => {}}>Copy link</MenubarItem>
      <MenubarItem onClick={() => {}}>Download PDF</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
);

// a row of menus: once one is open, the pointer or the arrow keys move to the next
const meta = {
  title: 'Navigation/Menubar',
  component: Menubar,
  args: { disabled: false, modal: true, loopFocus: true },
  render: args => (
    <Menubar {...args}>
      {siteMenu()}
      {scanMenu}
      {reportMenu}
    </Menubar>
  ),
} satisfies Meta<typeof Menubar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the first menu open from the start, in a box with room for it. It is not modal, so the page
// behind still scrolls
export const Open: Story = {
  args: { modal: false },
  render: args => (
    <div className="h-52 w-64">
      <Menubar {...args} className="w-fit">
        {siteMenu(true)}
        {scanMenu}
        {reportMenu}
      </Menubar>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

export const WithIconsAndShortcuts: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>Report</MenubarTrigger>
        <MenubarContent className="w-52">
          <MenubarItem onClick={() => {}}>
            <RefreshCwIcon /> Scan again
            <MenubarShortcut>⌘R</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={() => {}}>
            <PencilIcon /> Rename
            <MenubarShortcut>⌘E</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={() => {}}>
            <DownloadIcon /> Download PDF
            <MenubarShortcut>⌘D</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive" onClick={() => {}}>
            <Trash2Icon /> Delete
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      {scanMenu}
    </Menubar>
  ),
};

// inset lines up plain items with the checked ones
export const CheckboxItems: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel inset>Show</MenubarLabel>
            {SEVERITIES.map(severity => (
              <MenubarCheckboxItem key={severity} defaultChecked={severity !== 'Low'}>
                {severity}
              </MenubarCheckboxItem>
            ))}
            <MenubarCheckboxItem disabled>Info</MenubarCheckboxItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarItem inset onClick={() => {}}>
            Show every severity
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      {reportMenu}
    </Menubar>
  ),
};

export const RadioItems: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>Scan type</MenubarTrigger>
        <MenubarContent className="w-56">
          <MenubarGroup>
            <MenubarLabel inset>Run</MenubarLabel>
            <MenubarRadioGroup defaultValue="pentest">
              {SCAN_TYPES.map(type => (
                <MenubarRadioItem key={type.value} value={type.value}>
                  {type.label}
                </MenubarRadioItem>
              ))}
            </MenubarRadioGroup>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
      {reportMenu}
    </Menubar>
  ),
};

export const Submenu: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>Report</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={() => {}}>Copy link</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Download</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem onClick={() => {}}>JSON</MenubarItem>
              <MenubarItem onClick={() => {}}>CSV</MenubarItem>
              <MenubarItem onClick={() => {}}>PDF report</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
      {scanMenu}
    </Menubar>
  ),
};
