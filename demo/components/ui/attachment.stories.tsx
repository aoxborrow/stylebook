import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  ClockIcon,
  FileCodeIcon,
  FileTextIcon,
  FileWarningIcon,
  RefreshCwIcon,
  XIcon,
} from 'lucide-react';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment';
import { Spinner } from '@/components/ui/spinner';

const SIZES = ['default', 'sm', 'xs'] as const;
const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const STATES = ['idle', 'uploading', 'processing', 'error', 'done'] as const;

// a screenshot with no request to make: a plain drawing of a page as a data URL
const SCREENSHOT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%233c7eb7'/%3E%3Crect x='1' y='1' width='6' height='1' fill='white'/%3E%3Crect x='1' y='3' width='4' height='4' fill='white' fill-opacity='.6'/%3E%3C/svg%3E";

const FILES = [
  { icon: FileCodeIcon, name: 'openapi.yaml', detail: 'YAML · 18 KB' },
  { icon: FileTextIcon, name: 'login-flow.har', detail: 'HAR · 412 KB' },
  { icon: FileTextIcon, name: 'scope.txt', detail: 'Text · 1 KB' },
  { icon: FileTextIcon, name: 'example-com-report.pdf', detail: 'PDF · 2.4 MB' },
];

const remove = (name: string) => (
  <AttachmentActions>
    <AttachmentAction aria-label={`Remove ${name}`} onClick={() => {}}>
      <XIcon />
    </AttachmentAction>
  </AttachmentActions>
);

const meta = {
  title: 'Conversation/Attachment',
  component: Attachment,
  args: { state: 'done', size: 'default', orientation: 'horizontal', className: 'w-72' },
  argTypes: {
    state: { control: 'select', options: STATES },
    size: { control: 'select', options: SIZES },
    orientation: { control: 'select', options: ORIENTATIONS },
  },
  render: args => (
    <Attachment {...args}>
      <AttachmentMedia>
        <FileCodeIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>openapi.yaml</AttachmentTitle>
        <AttachmentDescription>YAML · 18 KB</AttachmentDescription>
      </AttachmentContent>
      {remove('openapi.yaml')}
    </Attachment>
  ),
} satisfies Meta<typeof Attachment>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: 'sm' } };

export const ExtraSmall: Story = { args: { size: 'xs' } };

// a tile with the media on top, which sets its own width
export const Vertical: Story = { args: { orientation: 'vertical', className: '' } };

// a picture as the media in place of an icon. The media styles a plain img, and a data URL
// leaves next/image nothing to do
export const Image: Story = {
  render: args => (
    <Attachment {...args}>
      <AttachmentMedia variant="image">
        <img src={SCREENSHOT} alt="The admin page of example.com" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>admin-page.png</AttachmentTitle>
        <AttachmentDescription>PNG · 820 KB</AttachmentDescription>
      </AttachmentContent>
      {remove('admin-page.png')}
    </Attachment>
  ),
};

export const TitleOnly: Story = {
  render: args => (
    <Attachment {...args}>
      <AttachmentContent>
        <AttachmentTitle>https://example.com/openapi.yaml</AttachmentTitle>
      </AttachmentContent>
      {remove('https://example.com/openapi.yaml')}
    </Attachment>
  ),
};

// picked and not sent yet, which gives it a dashed border
export const Idle: Story = {
  args: { state: 'idle' },
  render: args => (
    <Attachment {...args}>
      <AttachmentMedia>
        <ClockIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>openapi.yaml</AttachmentTitle>
        <AttachmentDescription>Ready to upload</AttachmentDescription>
      </AttachmentContent>
      {remove('openapi.yaml')}
    </Attachment>
  ),
};

export const Uploading: Story = {
  args: { state: 'uploading' },
  render: args => (
    <Attachment {...args}>
      <AttachmentMedia>
        <Spinner />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>login-flow.har</AttachmentTitle>
        <AttachmentDescription>Uploading · 64%</AttachmentDescription>
      </AttachmentContent>
      {remove('login-flow.har')}
    </Attachment>
  ),
};

// uploaded, and the agent is still reading it
export const Processing: Story = {
  args: { state: 'processing' },
  render: args => (
    <Attachment {...args}>
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>login-flow.har</AttachmentTitle>
        <AttachmentDescription>Reading 38 requests</AttachmentDescription>
      </AttachmentContent>
      {remove('login-flow.har')}
    </Attachment>
  ),
};

export const ErrorState: Story = {
  name: 'Error',
  args: { state: 'error' },
  render: args => (
    <Attachment {...args}>
      <AttachmentMedia>
        <FileWarningIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>login-flow.har</AttachmentTitle>
        <AttachmentDescription>The upload failed</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Upload login-flow.har again" onClick={() => {}}>
          <RefreshCwIcon />
        </AttachmentAction>
        <AttachmentAction aria-label="Remove login-flow.har" onClick={() => {}}>
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  ),
};

// the whole attachment opens the file, and its action still works on its own
export const AsLink: Story = {
  render: args => (
    <Attachment {...args}>
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>example-com-report.pdf</AttachmentTitle>
        <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
      </AttachmentContent>
      {remove('example-com-report.pdf')}
      <AttachmentTrigger
        render={
          <a
            href="https://example.com/report.pdf"
            target="_blank"
            rel="noreferrer"
            aria-label="Open example-com-report.pdf"
          />
        }
      />
    </Attachment>
  ),
};

// a row of attachments that scrolls sideways when it runs out of room
export const Group: Story = {
  render: args => (
    <AttachmentGroup className="w-96">
      {FILES.map(file => (
        <Attachment key={file.name} {...args} className="w-56">
          <AttachmentMedia>
            <file.icon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file.name}</AttachmentTitle>
            <AttachmentDescription>{file.detail}</AttachmentDescription>
          </AttachmentContent>
          {remove(file.name)}
        </Attachment>
      ))}
    </AttachmentGroup>
  ),
};
