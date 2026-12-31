import { useState } from 'react';
import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import type { DateRange } from 'react-day-picker';
import { Calendar } from '@/components/ui/calendar';

// a fixed month, so a story draws the same on any day
const MONTH = new Date(2026, 5, 1);
const FRAME = 'rounded-lg border';

// the picked day or range is the caller's state, so each mode is its own small component
function SingleDay({ disabledBefore }: { disabledBefore?: Date }) {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 5, 12));
  return (
    <Calendar
      mode="single"
      defaultMonth={MONTH}
      selected={day}
      onSelect={setDay}
      disabled={disabledBefore ? { before: disabledBefore } : undefined}
      className={FRAME}
    />
  );
}

function DayRange({ months = 1 }: { months?: number }) {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 5, 22),
    to: new Date(2026, 5, 30),
  });
  return (
    <Calendar
      mode="range"
      defaultMonth={MONTH}
      numberOfMonths={months}
      selected={range}
      onSelect={setRange}
      className={FRAME}
    />
  );
}

/** A month of days to pick a date or a range from. */
const meta = {
  title: 'Actions and forms/Calendar',
  component: Calendar,
  // a mode makes each day a button, at the calendar's cell size: with none the days are bare
  // numbers, set tight
  args: { mode: 'single', defaultMonth: MONTH, className: FRAME },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selected: Story = { render: () => <SingleDay /> };

export const Range: Story = { render: () => <DayRange /> };

export const TwoMonths: Story = { render: () => <DayRange months={2} /> };

// the month and year as menus, for a date far from today
export const Dropdowns: Story = {
  args: { captionLayout: 'dropdown' },
};

// the days before a date can't be picked
export const DisabledDays: Story = {
  render: () => <SingleDay disabledBefore={new Date(2026, 5, 10)} />,
};

export const WithoutOutsideDays: Story = { args: { showOutsideDays: false } };
