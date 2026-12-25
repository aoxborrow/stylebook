import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  ArrowUpRightIcon,
  FileCheckIcon,
  GlobeIcon,
  SearchIcon,
  ShieldCheckIcon,
} from 'lucide-react';
import { Link } from '@/lib/link';
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace';

// the agent's steps in a scan of example.com
const STEPS = [
  { icon: GlobeIcon, done: 'Crawled example.com', doing: 'Crawling example.com', detail: '48s' },
  {
    icon: SearchIcon,
    done: 'Found 38 parameters',
    doing: 'Looking for parameters',
    detail: '12s',
  },
  {
    icon: ShieldCheckIcon,
    done: 'Ran the injection checks',
    doing: 'Running the injection checks',
    detail: '2m 4s',
  },
  {
    icon: FileCheckIcon,
    done: 'Proved the backup file finding',
    doing: 'Proving the backup file finding',
    detail: '3s',
  },
];

const PROOF = `GET /old/backup.zip HTTP/1.1
Host: example.com

HTTP/1.1 200 OK
Content-Type: application/zip`;

const meta = {
  title: 'Conversation/Trace',
  component: Trace,
  args: { className: 'w-80' },
  render: args => (
    <Trace {...args}>
      {STEPS.map(step => (
        <TraceLine key={step.done}>
          <TraceIcon>
            <step.icon />
          </TraceIcon>
          <TraceTitle>{step.done}</TraceTitle>
        </TraceLine>
      ))}
    </Trace>
  ),
} satisfies Meta<typeof Trace>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutIcons: Story = {
  render: args => (
    <Trace {...args}>
      {STEPS.map(step => (
        <TraceLine key={step.done}>
          <TraceTitle>{step.done}</TraceTitle>
        </TraceLine>
      ))}
    </Trace>
  ),
};

// a description after the title, here how long each step took
export const WithDescriptions: Story = {
  render: args => (
    <Trace {...args}>
      {STEPS.map(step => (
        <TraceLine key={step.done}>
          <TraceIcon>
            <step.icon />
          </TraceIcon>
          <TraceTitle>{step.done}</TraceTitle>
          <TraceDescription>{step.detail}</TraceDescription>
        </TraceLine>
      ))}
    </Trace>
  ),
};

// a scan part way through: the running step shimmers, and the steps to come are dimmed
export const Running: Story = {
  render: args => (
    <Trace {...args}>
      {STEPS.map((step, index) => (
        <TraceLine
          key={step.done}
          status={index < 2 ? undefined : index === 2 ? 'running' : 'pending'}
        >
          <TraceIcon>
            <step.icon />
          </TraceIcon>
          <TraceTitle>{index < 2 ? step.done : step.doing}</TraceTitle>
        </TraceLine>
      ))}
    </Trace>
  ),
};

export const ErrorStatus: Story = {
  name: 'Error',
  render: args => (
    <Trace {...args}>
      <TraceLine>
        <TraceIcon>
          <GlobeIcon />
        </TraceIcon>
        <TraceTitle>Crawled example.com</TraceTitle>
      </TraceLine>
      <TraceLine status="error">
        <TraceIcon>
          <GlobeIcon />
        </TraceIcon>
        <TraceTitle>www.example.com did not answer</TraceTitle>
      </TraceLine>
    </Trace>
  ),
};

// a line as a link, which gives it a hover color, ending in an arrow
export const Links: Story = {
  render: args => (
    <Trace {...args}>
      {STEPS.map(step => (
        <Link key={step.done} href="/">
          <TraceLine>
            <TraceIcon>
              <step.icon />
            </TraceIcon>
            <TraceTitle>{step.done}</TraceTitle>
            <TraceIcon>
              <ArrowUpRightIcon />
            </TraceIcon>
          </TraceLine>
        </Link>
      ))}
    </Trace>
  ),
};

// a line that opens to show what the step did
export const Collapsible: Story = {
  render: args => (
    <Trace {...args}>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GlobeIcon />
            </TraceIcon>
            <TraceTitle>Crawled example.com</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          The crawl followed every link from the home page and found 214 pages on 2 hosts.
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
};

// open from the start, holding the request that proves the finding
export const CollapsibleOpen: Story = {
  render: args => (
    <Trace {...args}>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <FileCheckIcon />
            </TraceIcon>
            <TraceTitle>Proved the backup file finding</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap>{PROOF}</CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
};

// a whole trace inside one line, which sums it up
export const Nested: Story = {
  render: args => (
    <TraceCollapsible {...args} defaultOpen>
      <TraceCollapsibleTrigger>
        <TraceLine>
          <TraceTitle>Scanned example.com</TraceTitle>
          <TraceDescription>3m 7s</TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace>
          {STEPS.map(step => (
            <TraceLine key={step.done}>
              <TraceIcon>
                <step.icon />
              </TraceIcon>
              <TraceTitle>{step.done}</TraceTitle>
            </TraceLine>
          ))}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  ),
};
