import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@/components/ui/questionnaire';

const SHORTCUTS = ['letters', 'numbers'] as const;

// the questions and their choices, which the form takes up front: it counts them for the
// progress and gives each choice its shortcut
const QUESTIONS = [
  {
    name: 'scope',
    required: true,
    choices: [{ value: 'meeting' }, { value: 'decisions' }, { value: 'questions' }],
  },
  { name: 'details', choices: [{ value: 'dates' }, { value: 'actions' }, { value: 'costs' }] },
  {
    name: 'schedule',
    required: true,
    choices: [{ value: 'now' }, { value: 'tonight' }, { value: 'monday' }],
  },
] as const;

const SCOPE = [{ name: 'scope', required: true, choices: QUESTIONS[0].choices }] as const;

const LENGTH = [
  {
    name: 'length',
    required: true,
    choices: [{ value: 'line' }, { value: 'page' }, { value: 'report', disabled: true }],
  },
] as const;

// a story has nowhere to send the answers
const keep = (event: FormEvent) => event.preventDefault();

// each button shows only when it applies: Previous after the first question, Skip on one that
// is not required, and Submit in place of Next on the last
const actions = (
  <QuestionnaireActions>
    <QuestionnairePrevious />
    <QuestionnaireSkip />
    <QuestionnaireNext />
    <QuestionnaireSubmit>Write the summary</QuestionnaireSubmit>
  </QuestionnaireActions>
);

const scopeChoices = (
  <>
    <QuestionnaireChoice value="meeting">
      <span className="font-medium">The whole meeting</span>
      <QuestionnaireChoiceDescription>
        Every topic, in the order it came up
      </QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
    <QuestionnaireChoice value="decisions">
      <span className="font-medium">The decisions</span>
      <QuestionnaireChoiceDescription>
        What was agreed, and who will do it
      </QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
    <QuestionnaireChoice value="questions">
      <span className="font-medium">The open questions</span>
      <QuestionnaireChoiceDescription>Everything left to settle</QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
  </>
);

/** A set of questions asked one at a time, each with choices to pick from. */
const meta = {
  title: 'Conversation/Questionnaire',
  component: Questionnaire,
  args: { items: QUESTIONS, defaultItem: 'scope', className: 'w-96', onSubmit: keep },
  argTypes: {
    shortcuts: { control: 'select', options: SHORTCUTS },
  },
  render: args => (
    <Questionnaire {...args}>
      <QuestionnaireProgress />
      <QuestionnaireItem name="scope" required>
        <QuestionnaireTitle>What should the summary of the meeting cover?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose one.</QuestionnaireDescription>
        <QuestionnaireChoices>{scopeChoices}</QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="details" multiple>
        <QuestionnaireTitle>Which details matter most?</QuestionnaireTitle>
        <QuestionnaireDescription>
          Choose any that apply, or skip this question.
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="dates">Dates</QuestionnaireChoice>
          <QuestionnaireChoice value="actions">Action items</QuestionnaireChoice>
          <QuestionnaireChoice value="costs">Costs</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="schedule" required>
        <QuestionnaireTitle>When do you need the summary?</QuestionnaireTitle>
        <QuestionnaireDescription>Writing one takes a few minutes.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="now">Now</QuestionnaireChoice>
          <QuestionnaireChoice value="tonight">Tonight</QuestionnaireChoice>
          <QuestionnaireChoice value="monday">Monday morning</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      {actions}
    </Questionnaire>
  ),
} satisfies Meta<typeof Questionnaire>;

export default meta;
type Story = StoryObj<typeof meta>;

// one question at a time. Next without an answer shows the question's error
export const Default: Story = {};

// each choice gets a key, A to Z, and Enter goes on
export const LetterShortcuts: Story = { args: { shortcuts: 'letters' } };

export const NumberShortcuts: Story = { args: { shortcuts: 'numbers' } };

// a question that takes several answers has checkboxes, and one that is not required can
// be skipped
export const MultipleChoice: Story = { args: { defaultItem: 'details' } };

export const LastQuestion: Story = { args: { defaultItem: 'schedule' } };

// a field among the choices, for an answer that is none of them
export const WithInput: Story = {
  args: { items: SCOPE },
  render: args => (
    <Questionnaire {...args}>
      <QuestionnaireItem name="scope" required>
        <QuestionnaireTitle>What should the summary of the meeting cover?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose one, or type a topic.</QuestionnaireDescription>
        <QuestionnaireChoices>
          {scopeChoices}
          <QuestionnaireInput
            aria-label="Another topic"
            placeholder="Another topic, such as hiring"
          />
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      {actions}
    </Questionnaire>
  ),
};

// one choice already picked, and one that can't be
export const DisabledChoice: Story = {
  args: { items: LENGTH, defaultItem: 'length' },
  render: args => (
    <Questionnaire {...args}>
      <QuestionnaireItem name="length" required>
        <QuestionnaireTitle>How long should the summary be?</QuestionnaireTitle>
        <QuestionnaireDescription>
          A full report is not part of the free plan.
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="line">One line</QuestionnaireChoice>
          <QuestionnaireChoice value="page" defaultChecked>
            One page
          </QuestionnaireChoice>
          <QuestionnaireChoice value="report" disabled>
            Full report
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      {actions}
    </Questionnaire>
  ),
};

// a question marked invalid shows its error, here with the caller's own text
export const Invalid: Story = {
  args: { items: SCOPE },
  render: args => (
    <Questionnaire {...args}>
      <QuestionnaireItem name="scope" required invalid>
        <QuestionnaireTitle>What should the summary of the meeting cover?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose one.</QuestionnaireDescription>
        <QuestionnaireChoices>{scopeChoices}</QuestionnaireChoices>
        <QuestionnaireError>Choose what the summary should cover.</QuestionnaireError>
      </QuestionnaireItem>
      {actions}
    </Questionnaire>
  ),
};
