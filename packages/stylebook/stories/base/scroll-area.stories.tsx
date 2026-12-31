import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const FILES = [
  'README.md',
  'package.json',
  'tsconfig.json',
  'public/favicon.ico',
  'public/logo.svg',
  'src/app.tsx',
  'src/index.ts',
  'src/routes.ts',
  'src/theme.css',
  'src/components/button.tsx',
  'src/components/card.tsx',
  'src/components/dialog.tsx',
  'src/lib/dates.ts',
  'src/lib/utils.ts',
  'tests/app.test.tsx',
  'tests/utils.test.ts',
];

const ORDERS = `order,date,customer,email,items,total,status
1042,2026-12-14,Olivia Martin,olivia.martin@example.com,"Desk lamp, notebook, pack of pens",84.50,paid
1043,2026-12-14,Jackson Lee,jackson.lee@example.com,Monitor stand,49.00,paid
1044,2026-12-14,Isabella Nguyen,isabella.nguyen@example.com,"Keyboard, wrist rest",129.90,pending
1045,2026-12-15,William Kim,will@example.com,Office chair,219.00,paid
1046,2026-12-15,Sofia Davis,sofia.davis@example.com,"Notebook, sticky notes",12.75,refunded
1047,2026-12-15,Liam Johnson,liam@example.com,Standing desk,389.00,pending
1048,2026-12-16,Emma Wilson,emma.wilson@example.com,Desk mat,24.00,paid
1049,2026-12-16,Noah Brown,noah.brown@example.com,"Webcam, headset",158.40,paid
1050,2026-12-16,Ava Garcia,ava@example.com,Laptop sleeve,35.00,paid
1051,2026-12-17,Lucas Miller,lucas.miller@example.com,Cable tray,18.50,pending`;

// the area takes its size from its className and scrolls what does not fit
/** A scrolling region with scrollbars in the theme's style. */
const meta = {
  title: 'Layout/Scroll area',
  component: ScrollArea,
  args: { className: 'h-48 w-56 rounded-md border' },
  render: args => (
    <ScrollArea {...args}>
      <ul className="p-3 font-mono text-xs">
        {FILES.map(file => (
          <li key={file} className="border-b py-1.5 last:border-b-0">
            {file}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the bar along the bottom is one the caller adds
export const Horizontal: Story = {
  args: { className: 'w-72 rounded-md border' },
  render: args => (
    <ScrollArea {...args}>
      <div className="flex w-max gap-2 p-3">
        {FILES.map(file => (
          <span key={file} className="rounded-md bg-muted px-2 py-1 font-mono text-xs">
            {file}
          </span>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};

export const BothAxes: Story = {
  args: { className: 'h-40 w-72 rounded-md border' },
  render: args => (
    <ScrollArea {...args}>
      <pre className="w-max p-3 font-mono text-xs">{ORDERS}</pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};

// with nothing to scroll there is no bar
export const ShortContent: Story = {
  render: args => (
    <ScrollArea {...args}>
      <ul className="p-3 font-mono text-xs">
        {FILES.slice(0, 3).map(file => (
          <li key={file} className="border-b py-1.5 last:border-b-0">
            {file}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
};
