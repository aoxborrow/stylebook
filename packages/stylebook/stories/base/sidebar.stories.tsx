import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  BellIcon,
  FolderIcon,
  InboxIcon,
  KeyRoundIcon,
  PlusIcon,
  SettingsIcon,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
} from '@/components/ui/sidebar';

const PAGES = [
  { label: 'Inbox', icon: InboxIcon },
  { label: 'Projects', icon: FolderIcon },
  { label: 'Alerts', icon: BellIcon },
  { label: 'API keys', icon: KeyRoundIcon },
];

// every story draws the sidebar in place (collapsible="none") inside a box: the other modes fix
// it to the edge of the window, over whatever page shows the story
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="h-96 min-h-0 w-64 overflow-hidden rounded-lg border">
      {children}
    </SidebarProvider>
  );
}

function Pages({ badge = false }: { badge?: boolean }) {
  return (
    <SidebarMenu>
      {PAGES.map((page, index) => (
        <SidebarMenuItem key={page.label}>
          <SidebarMenuButton isActive={index === 0}>
            <page.icon />
            <span>{page.label}</span>
          </SidebarMenuButton>
          {badge && index < 2 ? <SidebarMenuBadge>{index === 0 ? 12 : 3}</SidebarMenuBadge> : null}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

/** An app's side navigation, which collapses to icons or off the screen. */
const meta = {
  title: 'Navigation/Sidebar',
  component: Sidebar,
  args: { collapsible: 'none', className: 'w-full' },
  render: args => (
    <Frame>
      <Sidebar {...args}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
              <Pages />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </Frame>
  ),
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// a header and a footer stay put while the groups between them scroll
export const HeaderAndFooter: Story = {
  render: args => (
    <Frame>
      <Sidebar {...args}>
        <SidebarHeader>
          <SidebarInput placeholder="Search" aria-label="Search" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
              <Pages />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarSeparator />
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <SettingsIcon />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </Frame>
  ),
};

// a group's own action beside its label, and counts beside its items
export const GroupActionAndBadges: Story = {
  render: args => (
    <Frame>
      <Sidebar {...args}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add a project">
              <PlusIcon />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <Pages badge />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </Frame>
  ),
};

export const SubMenu: Story = {
  render: args => (
    <Frame>
      <Sidebar {...args}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FolderIcon />
                    <span>Projects</span>
                  </SidebarMenuButton>
                  <SidebarMenuSub>
                    {['Website', 'Mobile app', 'Design system'].map((project, index) => (
                      <SidebarMenuSubItem key={project}>
                        <SidebarMenuSubButton isActive={index === 0}>
                          <span>{project}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <BellIcon />
                    <span>Alerts</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </Frame>
  ),
};

// the menu button's sizes, and its outline variant
export const ButtonSizes: Story = {
  render: args => (
    <Frame>
      <Sidebar {...args}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {(['sm', 'default', 'lg'] as const).map(size => (
                  <SidebarMenuItem key={size}>
                    <SidebarMenuButton size={size}>
                      <InboxIcon />
                      <span>Inbox ({size})</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton variant="outline">
                    <InboxIcon />
                    <span>Inbox (outline)</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </Frame>
  ),
};

// SidebarMenuSkeleton has no story: it picks a random width each time it renders, so a page
// that renders it on the server and again in the browser doesn't match
