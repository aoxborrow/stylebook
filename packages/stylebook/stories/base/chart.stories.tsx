import type { Meta, StoryObj } from '@aoxborrow/stylebook/csf';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis } from 'recharts';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

// a week of visits, by day and by device
const VISITS = [
  { day: 'Mon', desktop: 186, mobile: 80 },
  { day: 'Tue', desktop: 305, mobile: 200 },
  { day: 'Wed', desktop: 237, mobile: 120 },
  { day: 'Thu', desktop: 273, mobile: 190 },
  { day: 'Fri', desktop: 209, mobile: 130 },
  { day: 'Sat', desktop: 114, mobile: 60 },
  { day: 'Sun', desktop: 98, mobile: 44 },
];

const CONFIG = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
} satisfies ChartConfig;

// a chart's config names its colors as stock shadcn does, var(--chart-1). A theme may have
// the Tailwind names only (--color-chart-1), so each story sets the stock names from them
const CHART_COLORS = '[--chart-1:var(--color-chart-1)] [--chart-2:var(--color-chart-2)]';

/** A chart in the theme's colors, with a tooltip and a legend. */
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
      <BarChart accessibilityLayer data={VISITS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  ),
};

export const WithLegend: Story = {
  render: args => (
    <ChartContainer {...args}>
      <BarChart accessibilityLayer data={VISITS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  ),
};

export const Stacked: Story = {
  render: args => (
    <ChartContainer {...args}>
      <BarChart accessibilityLayer data={VISITS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Bar dataKey="desktop" stackId="visits" fill="var(--color-desktop)" radius={[0, 0, 4, 4]} />
        <Bar dataKey="mobile" stackId="visits" fill="var(--color-mobile)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  ),
};

export const Lines: Story = {
  render: args => (
    <ChartContainer {...args}>
      <LineChart accessibilityLayer data={VISITS} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line
          dataKey="desktop"
          type="monotone"
          stroke="var(--color-desktop)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          dataKey="mobile"
          type="monotone"
          stroke="var(--color-mobile)"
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
      <AreaChart accessibilityLayer data={VISITS} margin={{ left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
        <Area
          dataKey="desktop"
          type="monotone"
          fill="var(--color-desktop)"
          fillOpacity={0.3}
          stroke="var(--color-desktop)"
        />
      </AreaChart>
    </ChartContainer>
  ),
};
