import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQS = [
  {
    value: 'proven',
    question: 'What is a proven finding?',
    answer:
      'A proven finding is one the agent confirmed with a harmless test, and a second check confirmed again. The report shows the request.',
  },
  {
    value: 'severity',
    question: 'What does severity mean?',
    answer:
      'Severity is how much damage a finding could do, from critical down to info, and it sets when to fix it. A critical finding is one to fix today.',
  },
  {
    value: 'duration',
    question: 'How long does a scan take?',
    answer:
      'A scan ends when its checks finish or its agent hours run out, so it takes up to the scan’s budget: minutes for a quick check, up to 4 hours for a pentest.',
  },
];

const meta = {
  title: 'Disclosure/Accordion',
  component: Accordion,
  parameters: { layout: 'padded' },
  args: { multiple: false, disabled: false, hiddenUntilFound: false },
  render: args => (
    <Accordion {...args} className="max-w-xl">
      {FAQS.map(faq => (
        <AccordionItem key={faq.value} value={faq.value}>
          <AccordionTrigger>{faq.question}</AccordionTrigger>
          <AccordionContent>
            <p>{faq.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OneOpen: Story = { args: { defaultValue: ['proven'] } };

// several items can be open at once, as on the FAQ page
export const Multiple: Story = { args: { multiple: true, defaultValue: ['proven', 'severity'] } };

// a closed answer stays in the HTML, so find-in-page opens it (how FaqAccordion renders)
export const HiddenUntilFound: Story = { args: { hiddenUntilFound: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledItem: Story = {
  render: args => (
    <Accordion {...args} className="max-w-xl">
      {FAQS.map(faq => (
        <AccordionItem key={faq.value} value={faq.value} disabled={faq.value === 'severity'}>
          <AccordionTrigger>{faq.question}</AccordionTrigger>
          <AccordionContent>
            <p>{faq.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};

export const WithLinks: Story = {
  args: { defaultValue: ['contact'] },
  render: args => (
    <Accordion {...args} className="max-w-xl">
      <AccordionItem value="contact">
        <AccordionTrigger>Where is a site’s security contact published?</AccordionTrigger>
        <AccordionContent>
          <p>
            In a text file on the site at <code>/.well-known/security.txt</code>.
          </p>
          <p>
            The format is defined in <a href="https://www.rfc-editor.org/rfc/rfc9116">RFC 9116</a>.
          </p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="policy">
        <AccordionTrigger>Where is a site’s content policy published?</AccordionTrigger>
        <AccordionContent>
          <p>
            In its <code>Content-Security-Policy</code> header.
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
