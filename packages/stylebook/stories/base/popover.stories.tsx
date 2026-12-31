import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { InfoIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;

const FILE_DETAILS = [
  { label: 'Pages', value: '18' },
  { label: 'File size', value: '2.4 MB' },
  { label: 'Version', value: '7' },
];

// side and align are props of the content, so the content is the component the controls edit
/** A floating panel anchored to the control that opens it. */
const meta = {
  title: 'Overlays/Popover',
  component: PopoverContent,
  args: { side: 'bottom', align: 'center', sideOffset: 4 },
  argTypes: {
    side: { control: 'select', options: SIDES },
    align: { control: 'select', options: ALIGNS },
  },
  render: args => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>What is a workspace?</PopoverTrigger>
      <PopoverContent {...args}>
        <PopoverHeader>
          <PopoverTitle>Workspace</PopoverTitle>
          <PopoverDescription>
            A shared place for the projects and files of one team. A person can be in several.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
} satisfies Meta<typeof PopoverContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithBody: Story = {
  args: { align: 'start' },
  render: args => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>report.pdf</PopoverTrigger>
      <PopoverContent {...args}>
        <PopoverHeader>
          <PopoverTitle>File details</PopoverTitle>
          <PopoverDescription>A PDF, uploaded on 14 December</PopoverDescription>
        </PopoverHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          {FILE_DETAILS.map(row => [
            <dt key={`${row.label}-label`} className="text-muted-foreground">
              {row.label}
            </dt>,
            <dd key={row.label} className="font-mono text-xs">
              {row.value}
            </dd>,
          ])}
        </dl>
      </PopoverContent>
    </Popover>
  ),
};

export const TextOnly: Story = {
  args: { className: 'w-56' },
  render: args => (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label="About drafts" />}>
        <InfoIcon />
      </PopoverTrigger>
      <PopoverContent {...args}>
        <p>A draft is saved as you type, and only you can see it until you publish it.</p>
      </PopoverContent>
    </Popover>
  ),
};

// one popover on each side of its trigger
export const Sides: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {SIDES.map(side => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant="outline" />}>{side}</PopoverTrigger>
          <PopoverContent {...args} side={side} className="w-48">
            <p>Opens on the {side} of its trigger.</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
};

// each alignment along the trigger’s bottom edge
export const Alignments: Story = {
  render: args => (
    <div className="flex flex-wrap items-center gap-3">
      {ALIGNS.map(align => (
        <Popover key={align}>
          <PopoverTrigger render={<Button variant="outline" />}>{align}</PopoverTrigger>
          <PopoverContent {...args} align={align} className="w-48">
            <p>Aligned to the {align} of its trigger.</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
};
