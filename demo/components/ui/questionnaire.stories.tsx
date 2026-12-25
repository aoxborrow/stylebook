import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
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
    choices: [{ value: 'site' }, { value: 'login' }, { value: 'api' }],
  },
  { name: 'checks', choices: [{ value: 'injection' }, { value: 'access' }, { value: 'files' }] },
  {
    name: 'schedule',
    required: true,
    choices: [{ value: 'now' }, { value: 'tonight' }, { value: 'weekly' }],
  },
] as const;

const SCOPE = [{ name: 'scope', required: true, choices: QUESTIONS[0].choices }] as const;

const DEPTH = [
  {
    name: 'depth',
    required: true,
    choices: [{ value: 'check' }, { value: 'scan' }, { value: 'pentest', disabled: true }],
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
    <QuestionnaireSubmit>Start the scan</QuestionnaireSubmit>
  </QuestionnaireActions>
);

const scopeChoices = (
  <>
    <QuestionnaireChoice value="site">
      <span className="font-medium">The whole site</span>
      <QuestionnaireChoiceDescription>
        Every page the crawl can reach
      </QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
    <QuestionnaireChoice value="login">
      <span className="font-medium">The login pages</span>
      <QuestionnaireChoiceDescription>
        Sign in, sign up and password reset
      </QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
    <QuestionnaireChoice value="api">
      <span className="font-medium">The API</span>
      <QuestionnaireChoiceDescription>Everything under /api</QuestionnaireChoiceDescription>
    </QuestionnaireChoice>
  </>
);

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
        <QuestionnaireTitle>What should the scan of example.com cover?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose one.</QuestionnaireDescription>
        <QuestionnaireChoices>{scopeChoices}</QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="checks" multiple>
        <QuestionnaireTitle>Which checks matter most?</QuestionnaireTitle>
        <QuestionnaireDescription>
          Choose any that apply, or skip this question.
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="injection">Injection</QuestionnaireChoice>
          <QuestionnaireChoice value="access">Access control</QuestionnaireChoice>
          <QuestionnaireChoice value="files">Exposed files</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="schedule" required>
        <QuestionnaireTitle>When should the scan run?</QuestionnaireTitle>
        <QuestionnaireDescription>A scan takes up to 4 hours.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="now">Now</QuestionnaireChoice>
          <QuestionnaireChoice value="tonight">Tonight</QuestionnaireChoice>
          <QuestionnaireChoice value="weekly">Every week</QuestionnaireChoice>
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
export const MultipleChoice: Story = { args: { defaultItem: 'checks' } };

export const LastQuestion: Story = { args: { defaultItem: 'schedule' } };

// a field among the choices, for an answer that is none of them
export const WithInput: Story = {
  args: { items: SCOPE },
  render: args => (
    <Questionnaire {...args}>
      <QuestionnaireItem name="scope" required>
        <QuestionnaireTitle>What should the scan of example.com cover?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose one, or type a path.</QuestionnaireDescription>
        <QuestionnaireChoices>
          {scopeChoices}
          <QuestionnaireInput aria-label="Another path" placeholder="Another path, such as /shop" />
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      {actions}
    </Questionnaire>
  ),
};

// one choice already picked, and one that can't be
export const DisabledChoice: Story = {
  args: { items: DEPTH, defaultItem: 'depth' },
  render: args => (
    <Questionnaire {...args}>
      <QuestionnaireItem name="depth" required>
        <QuestionnaireTitle>How deep should the scan go?</QuestionnaireTitle>
        <QuestionnaireDescription>A pentest is not part of the free plan.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="check">Quick check</QuestionnaireChoice>
          <QuestionnaireChoice value="scan" defaultChecked>
            Scan
          </QuestionnaireChoice>
          <QuestionnaireChoice value="pentest" disabled>
            Pentest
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
        <QuestionnaireTitle>What should the scan of example.com cover?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose one.</QuestionnaireDescription>
        <QuestionnaireChoices>{scopeChoices}</QuestionnaireChoices>
        <QuestionnaireError>Choose what the scan should cover.</QuestionnaireError>
      </QuestionnaireItem>
      {actions}
    </Questionnaire>
  ),
};
