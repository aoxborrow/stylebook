import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  ArrowUpRightIcon,
  FileCheckIcon,
  FileTextIcon,
  PenLineIcon,
  SearchIcon,
} from 'lucide-react';
import { Link } from '../link';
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

// the assistant's steps in summing up a project's files
const STEPS = [
  {
    icon: SearchIcon,
    done: 'Searched the project files',
    doing: 'Searching the project files',
    detail: '48s',
  },
  {
    icon: FileTextIcon,
    done: 'Read 6 matching files',
    doing: 'Reading the matching files',
    detail: '12s',
  },
  {
    icon: PenLineIcon,
    done: 'Drafted the summary',
    doing: 'Drafting the summary',
    detail: '2m 4s',
  },
  {
    icon: FileCheckIcon,
    done: 'Saved the summary',
    doing: 'Saving the summary',
    detail: '3s',
  },
];

const FILES = `reports/q1.md
reports/q2.md
reports/q3.md
notes/budget.md
notes/hiring.md
notes/roadmap.md`;

/** The steps an assistant took, listed in order with their status. */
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

// a task part way through: the running step shimmers, and the steps to come are dimmed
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
          <SearchIcon />
        </TraceIcon>
        <TraceTitle>Searched the project files</TraceTitle>
      </TraceLine>
      <TraceLine status="error">
        <TraceIcon>
          <FileTextIcon />
        </TraceIcon>
        <TraceTitle>Failed to open notes/budget.md</TraceTitle>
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
              <SearchIcon />
            </TraceIcon>
            <TraceTitle>Searched the project files</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          The search went through all 214 files in the project and matched 6, in 2 folders.
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
};

// open from the start, holding the files the step read
export const CollapsibleOpen: Story = {
  render: args => (
    <Trace {...args}>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <FileTextIcon />
            </TraceIcon>
            <TraceTitle>Read 6 matching files</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent wrap>{FILES}</CodeBlockContent>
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
          <TraceTitle>Summarized the project files</TraceTitle>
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
