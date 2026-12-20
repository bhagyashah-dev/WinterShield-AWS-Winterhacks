import { Wind, Thermometer, Droplets, Gauge, Users, HeartPulse, Footprints } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAppState } from '@/state/AppState';
import { useRegionSnapshot } from '@/hooks/useRegionSnapshot';
import { useAsync } from '@/hooks/useAsync';
import { fetchAqiHistory } from '@/services/api';
import { aqiBand, HEALTH_GUIDANCE, PM_STANDARD } from '@/lib/aqi';
import { Card, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/misc';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetricTile } from '@/components/dashboard/MetricTile';
import { AlertList } from '@/components/dashboard/AlertList';
import { SourceNote } from '@/components/dashboard/SourceNote';
import { AXIS, GRID, TOOLTIP } from '@/components/dashboard/chartTheme';
import { HazardMap } from '@/components/map/HazardMap';
import { AqiIndicator } from '@/features/airguard/AqiIndicator';

function PmReading({ label, value, limit }) {
  const ratio = value / limit;
  return (
    <div className="rounded-lg border border-line bg-canvas/40 p-3">
      <p className="text-xs text-fg-2">{label}</p>
      <p className="mt-1 text-2xl font-medium tabular-nums">
        {value}
        <span className="ml-1 text-xs font-normal text-fg-3">µg/m³</span>
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-elevated">
        <div className="h-full rounded-full" style={{ width: `${Math.min(ratio / 6, 1) * 100}%`, background: ratio > 4 ? '#F87171' : ratio > 2 ? '#FB923C' : ratio > 1 ? '#FBBF24' : '#34D399' }} />
      </div>
      <p className="mt-1.5 text-2xs text-fg-3 tabular-nums">{ratio.toFixed(1)}× the 24-hour limit of {limit}</p>
    </div>
  );
}

export default function AirGuard() {
  const { state, inArea } = useAppState();
  const snap = useRegionSnapshot();
  const history = useAsync(
    () => fetchAqiHistory(state.region, state.location?.bounds),
    [state.region, state.location?.bounds],
    60 * 60 * 1000,
  );
  const c = snap.data?.current;
  const band = c ? aqiBand(c.aqi) : null;
  const guide = band ? HEALTH_GUIDANCE[band.id] : null;
  const alerts = state.alerts.filter((a) => a.category === 'air' && inArea(a));

  return (
    <>
      <PageHeader title="AirGuard" description="Air quality, pollution hotspots and health guidance." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader title="Air Quality Index" description={snap.data?.liveArea ? `Live around ${state.location.name}, Indian national scale` : 'Regional average of demo stations'} />
          <div className="px-4 pb-4">
            {snap.loading || !c ? (
              <Skeleton className="h-36" />
            ) : (
              <>
                <AqiIndicator aqi={c.aqi} />
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <PmReading label="PM2.5" value={c.pm25} limit={PM_STANDARD.pm25} />
                  <PmReading label="PM10" value={c.pm10} limit={PM_STANDARD.pm10} />
                </div>
                <div className="mt-3"><SourceNote source={snap.data.source} at={snap.data.observedAt} /></div>
              </>
            )}
          </div>
        </Card>

        <Card className="h-[420px] lg:col-span-7 lg:h-auto">
          <HazardMap title="Pollution hotspots" layers={['air']} defaultLayer="air" liveArea={snap.data?.liveArea} />
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader title="AQI history" description="Daily average from the live model window. Bar colour follows the AQI band; dashed line marks 300 (very poor)." />
          <div className="h-64 px-2 pb-4">
            {history.loading || !history.data ? (
              <Skeleton className="mx-2 h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={history.data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap={2}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...AXIS} interval={4} />
                  <YAxis {...AXIS} width={36} axisLine={false} domain={[0, 500]} ticks={[0, 100, 200, 300, 400, 500]} />
                  <ReferenceLine y={300} stroke="#F87171" strokeDasharray="3 3" strokeOpacity={0.7} />
                  <Tooltip {...TOOLTIP} cursor={{ fill: '#202D40' }} formatter={(v) => [`${v}, ${aqiBand(v).label}`, 'AQI']} />
                  <Bar dataKey="aqi" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                    {history.data.map((d) => <Cell key={d.date} fill={aqiBand(d.aqi).color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card className="lg:col-span-4">
          <CardHeader title="Environmental conditions" description="Weather affects how pollution disperses" />
          <div className="grid grid-cols-2 gap-2 px-4 pb-4">
            {snap.loading || !c ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[86px]" />)
            ) : (
              <>
                <MetricTile icon={Thermometer} label="Temperature" value={c.temp} unit="°C" />
                <MetricTile icon={Droplets} label="Humidity" value={c.humidity} unit="%" />
                <MetricTile icon={Wind} label="Wind speed" value={c.wind} unit="km/h" status={c.wind < 5 ? 'Calm, pollution lingers' : 'Light breeze'} />
                <MetricTile icon={Gauge} label="Dew point" value={c.dewPoint} unit="°C" status="Inversion likely at night" />
              </>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader title="Health recommendations" description={band ? `For ${band.label.toLowerCase()} air quality. General guidance, not medical advice.` : undefined} />
          <div className="grid gap-3 px-4 pb-4 sm:grid-cols-3">
            {!guide ? (
              <Skeleton className="h-28 sm:col-span-3" />
            ) : (
              [
                { icon: Users, title: 'Everyone', text: guide.general },
                { icon: HeartPulse, title: 'Sensitive groups', text: guide.sensitive },
                { icon: Footprints, title: 'Outdoor activity', text: guide.outdoor },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-lg border border-line bg-canvas/40 p-3">
                  <p className="flex items-center gap-2 text-sm font-medium"><Icon className="size-4 text-primary" />{title}</p>
                  <p className="mt-1.5 text-sm text-fg-2">{text}</p>
                </div>
              ))
            )}
          </div>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader title="Recent pollution alerts" />
          <div className="border-t border-line">
            <AlertList alerts={alerts} loading={state.loading} limit={4} dense />
          </div>
        </Card>
      </div>
    </>
  );
}
