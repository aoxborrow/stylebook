import type { Meta, StoryObj } from '@aoxborrow/showcase/csf';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis } from 'recharts';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

// the checks a week of scans ran, by day
const CHECKS = [
  { day: 'Mon', passed: 186, failed: 80 },
  { day: 'Tue', passed: 305, failed: 200 },
  { day: 'Wed', passed: 237, failed: 120 },
  { day: 'Thu', passed: 273, failed: 190 },
  { day: 'Fri', passed: 209, failed: 130 },
  { day: 'Sat', passed: 114, failed: 60 },
  { day: 'Sun', passed: 98, failed: 44 },
];

const CONFIG = {
  passed: { label: 'Checks passed', color: 'var(--chart-1)' },
  failed: { label: 'Checks failed', color: 'var(--chart-2)' },
} satisfies ChartConfig;

// a chart's config names its colors as stock shadcn does, var(--chart-1). The site's theme has
// the Tailwind names only (--color-chart-1), so each story sets the stock names from them
const CHART_COLORS = '[--chart-1:var(--color-chart-1)] [--chart-2:var(--color-chart-2)]';

const meta = {
  title: 'Data display/Chart',
  component: ChartContainer,
  args: { config: CONFIG, className: `h-56 w-112 max-w-full ${CHART_COLORS}`, children: <></> },
} satisfies Meta<typeof ChartContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bars: Story = {
  render: args => (
    <ChartContainer {...args}>
      <BarChart accessibilityLayer data={CHECKS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="passed" fill="var(--color-passed)" radius={4} />
        <Bar dataKey="failed" fill="var(--color-failed)" radius={4} />
      </BarChart>
    </ChartContainer>
  ),
};

export const WithLegend: Story = {
  render: args => (
    <ChartContainer {...args}>
      <BarChart accessibilityLayer data={CHECKS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="passed" fill="var(--color-passed)" radius={4} />
        <Bar dataKey="failed" fill="var(--color-failed)" radius={4} />
      </BarChart>
    </ChartContainer>
  ),
};

export const Stacked: Story = {
  render: args => (
    <ChartContainer {...args}>
      <BarChart accessibilityLayer data={CHECKS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Bar dataKey="passed" stackId="checks" fill="var(--color-passed)" radius={[0, 0, 4, 4]} />
        <Bar dataKey="failed" stackId="checks" fill="var(--color-failed)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  ),
};

export const Lines: Story = {
  render: args => (
    <ChartContainer {...args}>
      <LineChart accessibilityLayer data={CHECKS} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line
          dataKey="passed"
          type="monotone"
          stroke="var(--color-passed)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          dataKey="failed"
          type="monotone"
          stroke="var(--color-failed)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  ),
};

export const AreaFill: Story = {
  render: args => (
    <ChartContainer {...args}>
      <AreaChart accessibilityLayer data={CHECKS} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
        <Area
          dataKey="passed"
          type="monotone"
          fill="var(--color-passed)"
          fillOpacity={0.3}
          stroke="var(--color-passed)"
        />
      </AreaChart>
    </ChartContainer>
  ),
};
