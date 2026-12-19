import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS, GRID, TOOLTIP } from './chartTheme';

/**
 * Small multiples with a shared crosshair: one chart per measure,
 * so each keeps its own honest axis.
 */
const SERIES = [
  { key: 'temp', label: 'Temperature', unit: '°C', color: '#38BDF8' },
  { key: 'humidity', label: 'Humidity', unit: '%', color: '#2DD4BF', domain: [40, 100] },
  { key: 'aqi', label: 'AQI', unit: '', color: '#FBBF24', ref: { y: 300, label: 'Very poor above 300' } },
];

export function TrendChart({ data, series = SERIES, height = 84 }) {
  return (
    <div className="space-y-1">
      {series.map((s, i) => {
        const last = data[data.length - 1]?.[s.key];
        const isLast = i === series.length - 1;
        return (
          <div key={s.key} className="grid grid-cols-[96px_1fr] items-center gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-xs text-fg-2">
                <span className="h-0.5 w-3 rounded-full" style={{ background: s.color }} />
                {s.label}
              </p>
              <p className="text-lg font-medium tabular-nums">
                {last}
                <span className="ml-0.5 text-xs font-normal text-fg-3">{s.unit}</span>
              </p>
            </div>
            <div style={{ height: isLast ? height + 20 : height }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} syncId="env-trends" margin={{ top: 6, right: 4, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={s.color} stopOpacity={0.18} />
                      <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...AXIS} hide={!isLast} interval={5} height={20} />
                  <YAxis {...AXIS} width={32} domain={s.domain ?? ['auto', 'auto']} tickCount={3} axisLine={false} />
                  {s.ref && <ReferenceLine y={s.ref.y} stroke="#F87171" strokeDasharray="3 3" strokeOpacity={0.6} />}
                  <Tooltip {...TOOLTIP} formatter={(v) => [`${v}${s.unit ? ` ${s.unit}` : ''}`, s.label]} />
                  <Area type="monotone" dataKey={s.key} stroke={s.color} strokeWidth={2} fill={`url(#fill-${s.key})`} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: '#1A2535' }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}
    </div>
  );
}
