// the element is defined by importing its file: the stories are the markup it is used with
import './copy-button';

const BUTTON = 'rounded-md border border-border bg-background px-3 py-1.5 text-sm';

export default {
  title: 'Actions and forms/Copy button',
  parameters: {
    docs: { description: { component: 'A custom element: a button that copies a value.' } },
  },
  args: { value: 'yarn add --dev @aoxborrow/stylebook', label: 'Copy the command' },
  render: ({ value, label }: { value: string; label: string }) =>
    `<copy-button value="${value}"><button type="button" class="${BUTTON}">${label}</button></copy-button>`,
};

export const Default = {};

export const OwnWords = {
  args: { label: 'Copy link' },
  render: ({ value, label }: { value: string; label: string }) =>
    `<copy-button value="${value}" done="Link copied"><button type="button" class="${BUTTON}">${label}</button></copy-button>`,
};
