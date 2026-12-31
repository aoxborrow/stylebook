'use client';

import { Label, Pie, PieChart, usePlotArea } from 'recharts';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';

const pieChartData = [
  { browser: 'chrome', visitors: 275, fill: 'var(--color-chrome)' },
  { browser: 'safari', visitors: 200, fill: 'var(--color-safari)' },
  { browser: 'firefox', visitors: 287, fill: 'var(--color-firefox)' },
  { browser: 'edge', visitors: 173, fill: 'var(--color-edge)' },
];

const pieChartConfig = {
  visitors: {
    label: 'Visitors',
  },
  chrome: {
    label: 'Chrome',
    color: 'var(--chart-1)',
  },
  safari: {
    label: 'Safari',
    color: 'var(--chart-2)',
  },
  firefox: {
    label: 'Firefox',
    color: 'var(--chart-3)',
  },
  edge: {
    label: 'Edge',
    color: 'var(--chart-4)',
  },
} satisfies ChartConfig;

const totalVisitors = pieChartData.reduce((sum, item) => sum + item.visitors, 0);

// the total in the middle of the donut. It is placed by the plot area, where the pie is drawn,
// and not by the viewBox recharts hands a pie's label, which is not the same place in every
// version: in 3.8 its cy is the middle of the whole chart, legend included (14px lower here),
// and in 3.11 it is the pie's own middle
function VisitorsTotal() {
  const plot = usePlotArea();
  if (!plot) return null;
  const cx = plot.x + plot.width / 2;
  const cy = plot.y + plot.height / 2;
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="red">
      <tspan x={cx} y={cy - 2} className="fill-foreground text-2xl font-bold">
        {totalVisitors.toLocaleString()}
      </tspan>
      <tspan x={cx} y={cy + 18} className="fill-muted-foreground text-xs">
        Visitors
      </tspan>
    </text>
  );
}

export function PieChartCard() {
  const topBrowser = pieChartData.reduce((max, item) =>
    item.visitors > max.visitors ? item : max
  );
  const topBrowserShare = Math.round((topBrowser.visitors / totalVisitors) * 100);
  const topBrowserLabel =
    pieChartConfig[topBrowser.browser as keyof typeof pieChartConfig]?.label ?? 'Top';

  return (
    <Card>
      <CardHeader className="pb-0">
        <CardTitle>Browser Share</CardTitle>
        <CardDescription>January - June 2026</CardDescription>
        <CardAction>
          <Badge variant="outline">{topBrowserLabel}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="pt-0">
        <ChartContainer
          config={pieChartConfig}
          className="mx-auto aspect-square max-h-[190px] w-full"
        >
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={pieChartData}
              dataKey="visitors"
              nameKey="browser"
              innerRadius={50}
              strokeWidth={5}
            >
              <Label content={VisitorsTotal} />
            </Pie>
            {/* the class is on the legend's content, which is what it styles. recharts hands a
                legend's props to its content, but its types (as of 3.11) take no className on the
                legend itself */}
            <ChartLegend
              content={<ChartLegendContent nameKey="browser" className="translate-y-2" />}
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-2">
        <div className="flex items-center text-xs">
          <span className="font-medium">{topBrowserLabel}</span>
          <span className="ml-auto text-muted-foreground tabular-nums">{topBrowserShare}%</span>
        </div>
        <Progress
          value={topBrowserShare}
          className="**:data-[slot=progress-indicator]:bg-chart-3"
        />
      </CardFooter>
    </Card>
  );
}
