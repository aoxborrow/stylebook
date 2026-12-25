import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Textarea } from '@/components/ui/textarea';

const SITES = 'example.com\nshop.example.com\nexample.org';

const PROOF =
  'GET https://example.com/downloads/site-backup.zip from 203.0.113.10 returned 200 OK and a 48 MB zip';

const meta = {
  title: 'Actions and forms/Textarea',
  component: Textarea,
  args: {
    'placeholder': 'One site per line',
    'aria-label': 'Sites',
    'disabled': false,
    'readOnly': false,
  },
  decorators: [
    Story => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// the textarea grows with its content
export const WithValue: Story = { args: { defaultValue: SITES } };

export const Disabled: Story = { args: { disabled: true, defaultValue: SITES } };

export const ReadOnly: Story = {
  args: { 'readOnly': true, 'defaultValue': PROOF, 'aria-label': 'Proof' },
};

export const Invalid: Story = {
  args: { 'aria-invalid': true, 'defaultValue': 'example.com\nexample..org' },
};
