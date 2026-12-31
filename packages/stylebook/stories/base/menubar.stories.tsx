import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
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

const FILTERS = ['Unread', 'Important', 'Flagged', 'Archived'];
const DEVICE_SIZES = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

const fileMenu = (open = false) => (
  <MenubarMenu defaultOpen={open}>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onClick={() => {}}>New file</MenubarItem>
      <MenubarItem onClick={() => {}}>Rename</MenubarItem>
      <MenubarItem onClick={() => {}}>Duplicate</MenubarItem>
      <MenubarSeparator />
      <MenubarItem variant="destructive" onClick={() => {}}>
        Delete
      </MenubarItem>
    </MenubarContent>
  </MenubarMenu>
);

const editMenu = (
  <MenubarMenu>
    <MenubarTrigger>Edit</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onClick={() => {}}>Undo</MenubarItem>
      <MenubarItem onClick={() => {}}>Find and replace</MenubarItem>
      <MenubarItem disabled>Redo</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
);

const shareMenu = (
  <MenubarMenu>
    <MenubarTrigger>Share</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onClick={() => {}}>Copy link</MenubarItem>
      <MenubarItem onClick={() => {}}>Download PDF</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
);

// a row of menus: once one is open, the pointer or the arrow keys move to the next
/** A row of menus, as at the top of a desktop app. */
const meta = {
  title: 'Navigation/Menubar',
  component: Menubar,
  args: { disabled: false, modal: true, loopFocus: true },
  render: args => (
    <Menubar {...args}>
      {fileMenu()}
      {editMenu}
      {shareMenu}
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
        {fileMenu(true)}
        {editMenu}
        {shareMenu}
      </Menubar>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

export const WithIconsAndShortcuts: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent className="w-52">
          <MenubarItem onClick={() => {}}>
            <RefreshCwIcon /> Reload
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
      {editMenu}
    </Menubar>
  ),
};

// inset lines up plain items with the checked ones
export const CheckboxItems: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>Filters</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel inset>Show</MenubarLabel>
            {FILTERS.map(filter => (
              <MenubarCheckboxItem key={filter} defaultChecked={filter !== 'Archived'}>
                {filter}
              </MenubarCheckboxItem>
            ))}
            <MenubarCheckboxItem disabled>Spam</MenubarCheckboxItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarItem inset onClick={() => {}}>
            Show all
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      {shareMenu}
    </Menubar>
  ),
};

export const RadioItems: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent className="w-56">
          <MenubarGroup>
            <MenubarLabel inset>Device size</MenubarLabel>
            <MenubarRadioGroup defaultValue="md">
              {DEVICE_SIZES.map(size => (
                <MenubarRadioItem key={size.value} value={size.value}>
                  {size.label}
                </MenubarRadioItem>
              ))}
            </MenubarRadioGroup>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
      {shareMenu}
    </Menubar>
  ),
};

export const Submenu: Story = {
  render: args => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>Share</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={() => {}}>Copy link</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Download</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem onClick={() => {}}>JSON</MenubarItem>
              <MenubarItem onClick={() => {}}>CSV</MenubarItem>
              <MenubarItem onClick={() => {}}>PDF</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
      {editMenu}
    </Menubar>
  ),
};
