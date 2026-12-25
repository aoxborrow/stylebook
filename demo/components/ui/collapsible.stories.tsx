import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { ChevronRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const HOSTS = ['example.com', 'www.example.com', 'api.example.com'];

// the stock collapsible has no styles of its own: the trigger here is a button, and its
// chevron turns while the panel is open
const meta = {
  title: 'Disclosure/Collapsible',
  component: Collapsible,
  args: { defaultOpen: false, disabled: false, className: 'w-64' },
  render: args => (
    <Collapsible {...args}>
      <CollapsibleTrigger
        render={<Button variant="ghost" size="sm" className="group w-full justify-start" />}
      >
        <ChevronRightIcon className="transition-transform group-data-panel-open:rotate-90" />
        {HOSTS.length} hosts scanned
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="flex flex-col gap-1 py-1 pl-8 font-mono text-xs text-muted-foreground">
          {HOSTS.map(host => (
            <li key={host}>{host}</li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  ),
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

export const Disabled: Story = { args: { disabled: true } };
