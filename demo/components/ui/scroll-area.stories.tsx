import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const PATHS = [
  '/',
  '/login',
  '/signup',
  '/account',
  '/admin/',
  '/api/v1/users',
  '/api/v1/orders',
  '/cart',
  '/checkout',
  '/old/backup.zip',
  '/robots.txt',
  '/search',
  '/sitemap.xml',
  '/static/app.js',
  '/upload',
  '/.well-known/security.txt',
];

const RESPONSE = `HTTP/1.1 200 OK
Server: nginx
Content-Type: text/html; charset=utf-8
Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.example.com; img-src 'self' data:
Strict-Transport-Security: max-age=31536000; includeSubDomains
Set-Cookie: session=abc123; Path=/; HttpOnly; SameSite=Lax
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Cache-Control: no-store
Vary: Accept-Encoding
Date: Mon, 14 Dec 2026 09:30:00 GMT`;

// the area takes its size from its className and scrolls what does not fit
const meta = {
  title: 'Layout/Scroll area',
  component: ScrollArea,
  args: { className: 'h-48 w-56 rounded-md border' },
  render: args => (
    <ScrollArea {...args}>
      <ul className="p-3 font-mono text-xs">
        {PATHS.map(path => (
          <li key={path} className="border-b py-1.5 last:border-b-0">
            {path}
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
        {PATHS.map(path => (
          <span key={path} className="rounded-md bg-muted px-2 py-1 font-mono text-xs">
            {path}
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
      <pre className="w-max p-3 font-mono text-xs">{RESPONSE}</pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};

// with nothing to scroll there is no bar
export const ShortContent: Story = {
  render: args => (
    <ScrollArea {...args}>
      <ul className="p-3 font-mono text-xs">
        {PATHS.slice(0, 3).map(path => (
          <li key={path} className="border-b py-1.5 last:border-b-0">
            {path}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
};
