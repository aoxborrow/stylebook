import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQS = [
  {
    value: 'accessible',
    question: 'Is it accessible?',
    answer: 'Yes. It adheres to the WAI-ARIA design pattern.',
  },
  {
    value: 'styled',
    question: 'Is it styled?',
    answer: 'Yes. It comes with default styles that match the other components’ aesthetic.',
  },
  {
    value: 'animated',
    question: 'Is it animated?',
    answer: 'Yes. It’s animated by default, but you can disable it if you prefer.',
  },
];

/** Stacked headings that each open a section of content. */
const meta = {
  title: 'Layout/Accordion',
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

export const OneOpen: Story = { args: { defaultValue: ['accessible'] } };

// several items can be open at once
export const Multiple: Story = { args: { multiple: true, defaultValue: ['accessible', 'styled'] } };

// a closed answer stays in the HTML, so find-in-page opens it
export const HiddenUntilFound: Story = { args: { hiddenUntilFound: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledItem: Story = {
  render: args => (
    <Accordion {...args} className="max-w-xl">
      {FAQS.map(faq => (
        <AccordionItem key={faq.value} value={faq.value} disabled={faq.value === 'styled'}>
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
  args: { defaultValue: ['install'] },
  render: args => (
    <Accordion {...args} className="max-w-xl">
      <AccordionItem value="install">
        <AccordionTrigger>How do I add a component to my app?</AccordionTrigger>
        <AccordionContent>
          <p>
            Run <code>npx shadcn@latest add accordion</code> in your project.
          </p>
          <p>
            The command is described in the <a href="https://ui.shadcn.com/docs/cli">CLI docs</a>.
          </p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="location">
        <AccordionTrigger>Where does the component’s file go?</AccordionTrigger>
        <AccordionContent>
          <p>
            In the folder your <code>components.json</code> file names.
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
