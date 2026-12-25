import { useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  BugIcon,
  FileTextIcon,
  GlobeIcon,
  KeyRoundIcon,
  PlusIcon,
  RefreshCwIcon,
  UsersIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';

const PAGES = [
  { icon: GlobeIcon, label: 'Sites' },
  { icon: BugIcon, label: 'Findings' },
  { icon: FileTextIcon, label: 'Reports' },
  { icon: UsersIcon, label: 'Team' },
  { icon: KeyRoundIcon, label: 'API keys' },
];
const SITES = ['example.com', 'shop.example.com', 'example.org'];
const SEVERITIES = ['Critical', 'High', 'Medium', 'Low', 'Info'];

const pages = PAGES.map(page => (
  <CommandItem key={page.label}>
    <page.icon /> {page.label}
  </CommandItem>
));

// a search that starts with text in it, so the list opens already filtered
function Search({ query }: { query: string }) {
  const [search, setSearch] = useState(query);
  return <CommandInput placeholder="Search" value={search} onValueChange={setSearch} />;
}

// the palette in a dialog, opened by a button
function Palette() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Search
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Find a page or a site"
      >
        <Command>
          <CommandInput placeholder="Search" />
          <CommandList>
            <CommandEmpty>Nothing found.</CommandEmpty>
            <CommandGroup heading="Go to">{pages}</CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

// the command fills its parent, so each story gives it a box
const meta = {
  title: 'Actions and forms/Command',
  component: Command,
  args: { label: 'Search', loop: false, className: 'border' },
  render: args => (
    <div className="w-80">
      <Command {...args}>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Go to">{pages}</CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Groups: Story = {
  render: args => (
    <div className="w-80">
      <Command {...args}>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Sites">
            {SITES.map(site => (
              <CommandItem key={site}>
                <GlobeIcon /> {site}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem>
              <PlusIcon /> Add a site
            </CommandItem>
            <CommandItem>
              <RefreshCwIcon /> Scan every site
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
};

export const Shortcuts: Story = {
  render: args => (
    <div className="w-80">
      <Command {...args}>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Actions">
            <CommandItem>
              <PlusIcon /> Add a site
              <CommandShortcut>⌘N</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <RefreshCwIcon /> Scan now
              <CommandShortcut>⌘R</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <FileTextIcon /> Download report
              <CommandShortcut>⌘D</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
};

export const DisabledItem: Story = {
  render: args => (
    <div className="w-80">
      <Command {...args}>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Actions">
            <CommandItem>
              <PlusIcon /> Add a site
            </CommandItem>
            <CommandItem disabled>
              <RefreshCwIcon /> Scan now
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
};

// an item marked data-checked draws a check at its end
export const CheckedItems: Story = {
  render: args => (
    <div className="w-80">
      <Command {...args}>
        <CommandInput placeholder="Filter severities" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Show">
            {SEVERITIES.map(severity => (
              <CommandItem
                key={severity}
                data-checked={severity === 'Critical' || severity === 'High'}
              >
                {severity}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
};

export const Filtered: Story = {
  render: args => (
    <div className="w-80">
      <Command {...args}>
        <Search query="example" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Go to">{pages}</CommandGroup>
          <CommandGroup heading="Sites">
            {SITES.map(site => (
              <CommandItem key={site}>
                <GlobeIcon /> {site}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
};

// a search that matches no item
export const Empty: Story = {
  render: args => (
    <div className="w-80">
      <Command {...args}>
        <Search query="staging" />
        <CommandList>
          <CommandEmpty>Nothing found.</CommandEmpty>
          <CommandGroup heading="Go to">{pages}</CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
};

export const Dialog: Story = { render: () => <Palette /> };
