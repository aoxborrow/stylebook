// a page of the demo's own, which demo/showcase.config.ts lists under Colors: the five chart
// colors as a chart draws them, side by side, which the tokens page shows one at a time
const BARS = [
  { token: 'chart-1', className: 'bg-chart-1', height: 44 },
  { token: 'chart-2', className: 'bg-chart-2', height: 72 },
  { token: 'chart-3', className: 'bg-chart-3', height: 58 },
  { token: 'chart-4', className: 'bg-chart-4', height: 96 },
  { token: 'chart-5', className: 'bg-chart-5', height: 80 },
];

export default function ChartColors() {
  return (
    <div className="max-w-md rounded-xl border bg-card p-6 text-card-foreground">
      <p className="text-sm text-muted-foreground">
        The five chart colors together, in the order a chart takes them.
      </p>
      <div className="mt-6 flex items-end gap-3">
        {BARS.map(bar => (
          <div key={bar.token} className="flex flex-1 flex-col items-center gap-2">
            <div
              className={`w-full rounded-md ${bar.className}`}
              style={{ height: bar.height * 1.5 }}
            />
            <span className="font-mono text-xs text-muted-foreground">{bar.token}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
