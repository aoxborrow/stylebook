import { useEffect, useId, useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { ChevronDownIcon, TerminalIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block';
import { useHighlightedCode } from '@/hooks/use-highlighted-code';

const VARIANTS = ['default', 'destructive'] as const;
const SIZES = ['default', 'sm'] as const;

const REQUEST = `GET /v1/projects/42 HTTP/1.1
Host: api.example.com
User-Agent: Example/1.0
Accept: application/json`;

const RESPONSE = `HTTP/1.1 200 OK
Cache-Control: max-age=3600
Content-Type: application/json
Content-Length: 1284
Last-Modified: Fri, 14 Aug 2026 09:12:44 GMT`;

const CURL = `curl -i https://api.example.com/v1/projects \\
  -H 'User-Agent: Example/1.0' \\
  -H 'Accept: application/json'`;

const LONG_CURL =
  "curl -i 'https://api.example.com/v1/projects?status=active&sort=updated&page=1&per_page=50' -H 'User-Agent: Example/1.0' -H 'Accept: application/json'";

const TIMEOUT = 'curl: (28) Failed to connect to api.example.com port 443 after 10002 ms';

const ORDER = `{
  "id": "order-1042",
  "status": "shipped",
  "customer": "Jane Doe",
  "url": "https://example.com/orders/1042",
  "total": 129.5,
  "paid": true,
  "items": ["notebook", "pen"]
}`;

// a change to a function, from line 41 of its file
const CHANGE = [
  { text: 'function total(items) {' },
  { text: '  return items.length;', variant: 'removed' },
  { text: '  const prices = items.map(item => item.price);', variant: 'added' },
  { text: '  return prices.reduce((sum, price) => sum + price, 0);', variant: 'added' },
  { text: '}' },
] as const;

const LOG = [
  '12:04:01 build  install dependencies',
  '12:04:09 build  compile 148 modules',
  '12:04:14 build  bundle app.js 212 kB',
  '12:04:14 build  bundle app.css 38 kB',
  '12:04:15 test   run 64 tests',
  '12:04:27 test   64 passed, 0 failed',
  '12:04:28 upload app.js',
  '12:04:29 upload app.css',
  '12:04:30 upload index.html',
  '12:04:31 deploy switch to version 42',
  '12:04:32 deploy check the home page 200',
  '12:04:32 done   deployed in 31 s',
].join('\n');

// the code colored by its language. The colors load after the first paint, so the code shows
// plain until they do, and a language the highlighter does not know stays plain
function Highlighted({
  code,
  language,
  ...props
}: React.ComponentProps<typeof CodeBlockContent> & { code: string; language: string }) {
  const lines = useHighlightedCode(code, language);
  return (
    <CodeBlockContent {...props}>
      {lines.map((line, index) => (
        <CodeBlockLine key={index}>{line}</CodeBlockLine>
      ))}
    </CodeBlockContent>
  );
}

function Expandable(props: React.ComponentProps<typeof CodeBlock>) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <CodeBlock {...props}>
      <CodeBlockHeader>
        <CodeBlockTitle>Build log</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent
        id={id}
        className={open ? undefined : 'max-h-32 scroll-fade-y overflow-y-hidden'}
      >
        {LOG}
      </CodeBlockContent>
      <CodeBlockFooter className="justify-center">
        <Button
          variant="ghost"
          size="xs"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <ChevronDownIcon className={open ? 'rotate-180' : undefined} />
          {open ? 'Show less' : 'Show more'}
        </Button>
      </CodeBlockFooter>
    </CodeBlock>
  );
}

// the code arrives a few characters at a time, as it does in an answer that is being written.
// It starts complete, and Replay writes it again
function Streamed(props: React.ComponentProps<typeof CodeBlock>) {
  const [length, setLength] = useState(ORDER.length);
  const writing = length < ORDER.length;
  useEffect(() => {
    if (!writing) return;
    const timeout = setTimeout(() => setLength(length + 3), 30);
    return () => clearTimeout(timeout);
  }, [length, writing]);
  return (
    <CodeBlock {...props}>
      <CodeBlockHeader>
        <CodeBlockTitle>order.json</CodeBlockTitle>
        <CodeBlockActions>
          <Button variant="ghost" size="xs" disabled={writing} onClick={() => setLength(0)}>
            Replay
          </Button>
        </CodeBlockActions>
      </CodeBlockHeader>
      <Highlighted code={ORDER.slice(0, length)} language="json" lineNumbers />
    </CodeBlock>
  );
}

/** Code set in monospace, with optional line numbers, a header and a copy button. */
const meta = {
  title: 'Data display/Code block',
  component: CodeBlock,
  args: { variant: 'default', size: 'default', className: 'w-112' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'select', options: SIZES },
  },
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockContent>{REQUEST}</CodeBlockContent>
    </CodeBlock>
  ),
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: 'sm' } };

// a long line scrolls sideways unless the content wraps
export const Wrap: Story = {
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockContent wrap>{LONG_CURL}</CodeBlockContent>
    </CodeBlock>
  ),
};

export const LineNumbers: Story = {
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockContent lineNumbers>{RESPONSE}</CodeBlockContent>
    </CodeBlock>
  ),
};

// a title, and a button that copies the code
export const WithHeader: Story = {
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <TerminalIcon />
          Terminal
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={CURL} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>{CURL}</CodeBlockContent>
    </CodeBlock>
  ),
};

// with no header the actions float over the code, and show on hover or focus
export const FloatingActions: Story = {
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockActions>
        <CodeBlockCopyButton value={CURL} />
      </CodeBlockActions>
      <CodeBlockContent>{CURL}</CodeBlockContent>
    </CodeBlock>
  ),
};

export const Destructive: Story = {
  args: { variant: 'destructive' },
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockHeader>
        <CodeBlockTitle>The request failed</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent wrap>{TIMEOUT}</CodeBlockContent>
    </CodeBlock>
  ),
};

export const SyntaxHighlighting: Story = {
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockHeader>
        <CodeBlockTitle>order.json</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={ORDER} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <Highlighted code={ORDER} language="json" lineNumbers />
    </CodeBlock>
  ),
};

// lines picked out with a fill, here the status and the content type of a response
export const HighlightedLines: Story = {
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockContent lineNumbers>
        {RESPONSE.split('\n').map((line, index) => (
          <CodeBlockLine
            key={line}
            variant={index === 0 || index === 2 ? 'highlighted' : 'default'}
          >
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  ),
};

// added and removed lines, numbered from the line the change starts at in its file
export const Diff: Story = {
  render: args => (
    <CodeBlock {...args}>
      <CodeBlockHeader>
        <CodeBlockTitle>cart.js</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers startLine={41}>
        {CHANGE.map(line => (
          <CodeBlockLine key={line.text} variant={'variant' in line ? line.variant : 'default'}>
            {line.text}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  ),
};

// a footer under the code, here with a button that shows the rest of a long log
export const WithFooter: Story = {
  render: args => <Expandable {...args} />,
};

export const Streaming: Story = {
  render: args => <Streamed {...args} />,
};
