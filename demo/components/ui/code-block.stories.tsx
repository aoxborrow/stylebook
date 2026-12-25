import { useEffect, useId, useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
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

const REQUEST = `GET /old/backup.zip HTTP/1.1
Host: example.com
User-Agent: Example/1.0
Accept: */*`;

const RESPONSE = `HTTP/1.1 200 OK
Server: nginx
Content-Type: application/zip
Content-Length: 48211375
Last-Modified: Fri, 14 Aug 2026 09:12:44 GMT`;

const CURL = `curl -i https://example.com/old/backup.zip \\
  -H 'User-Agent: Example/1.0' \\
  -H 'Accept: */*'`;

const LONG_CURL =
  "curl -i 'https://example.com/search?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E&page=1' -H 'User-Agent: Example/1.0' -H 'Accept: text/html'";

const TIMEOUT = 'curl: (28) Failed to connect to www.example.com port 443 after 10002 ms';

const FINDING = `{
  "id": "backup-file",
  "severity": "high",
  "title": "Backup file anyone can download",
  "url": "https://example.com/old/backup.zip",
  "host": "203.0.113.10",
  "proven": true,
  "references": ["CVE-2026-1234"]
}`;

// the fix for the finding, in the site's nginx config, from line 41 of the file
const FIX = [
  { text: 'location /old/ {' },
  { text: '  autoindex on;', variant: 'removed' },
  { text: '  deny all;', variant: 'added' },
  { text: '  return 404;', variant: 'added' },
  { text: '}' },
] as const;

const LOG = [
  '12:04:01 crawl  GET / 200',
  '12:04:01 crawl  GET /login 200',
  '12:04:02 crawl  GET /upload 200',
  '12:04:02 crawl  GET /search?q=test 200',
  '12:04:03 crawl  GET /old/ 200',
  '12:04:03 crawl  GET /old/backup.zip 200',
  '12:04:09 check  backup-file /old/backup.zip',
  '12:04:10 proof  GET /old/backup.zip 200',
  '12:04:10 proof  confirmed by a second check',
  '12:04:11 check  login-limit /login',
  '12:04:31 proof  40 attempts, none refused',
  '12:04:32 done   2 findings proven',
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
        <CodeBlockTitle>Scan log</CodeBlockTitle>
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
  const [length, setLength] = useState(FINDING.length);
  const writing = length < FINDING.length;
  useEffect(() => {
    if (!writing) return;
    const timeout = setTimeout(() => setLength(length + 3), 30);
    return () => clearTimeout(timeout);
  }, [length, writing]);
  return (
    <CodeBlock {...props}>
      <CodeBlockHeader>
        <CodeBlockTitle>finding.json</CodeBlockTitle>
        <CodeBlockActions>
          <Button variant="ghost" size="xs" disabled={writing} onClick={() => setLength(0)}>
            Replay
          </Button>
        </CodeBlockActions>
      </CodeBlockHeader>
      <Highlighted code={FINDING.slice(0, length)} language="json" lineNumbers />
    </CodeBlock>
  );
}

const meta = {
  title: 'Content/Code block',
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
        <CodeBlockTitle>finding.json</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={FINDING} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <Highlighted code={FINDING} language="json" lineNumbers />
    </CodeBlock>
  ),
};

// lines picked out with a fill, here the two in the response that prove the finding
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
        <CodeBlockTitle>nginx.conf</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers startLine={41}>
        {FIX.map(line => (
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
