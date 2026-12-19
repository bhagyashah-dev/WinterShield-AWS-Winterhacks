import { useMemo, useState } from 'react';
import { Thermometer, Droplets, Snowflake, CloudFog, Sprout, CircleCheck, Info } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAppState } from '@/state/AppState';
import { useRegionSnapshot } from '@/hooks/useRegionSnapshot';
import { useAsync } from '@/hooks/useAsync';
import { fetchAgriWeather } from '@/services/api';
import { inRegion } from '@/data/regions';
import { CROPS, RECOMMENDATIONS } from '@/data/agri';
import { buildAdvisories } from '@/lib/advisories';
import { dewCondition } from '@/lib/weather';
import { round } from '@/lib/utils';
import { SEVERITY_META, bySeverityDesc } from '@/lib/severity';
import { Card, CardHeader } from '@/components/ui/card';
import { Segmented } from '@/components/ui/form';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetricTile } from '@/components/dashboard/MetricTile';
import { AlertList } from '@/components/dashboard/AlertList';
import { SourceNote } from '@/components/dashboard/SourceNote';
import { AXIS, GRID, TOOLTIP } from '@/components/dashboard/chartTheme';
import { HazardMap } from '@/components/map/HazardMap';
import { AdvisoryCard } from '@/features/agrifog/AdvisoryCard';

export default function AgriFog() {
  const { state } = useAppState();
  const [crop, setCrop] = useState('wheat');
  const snap = useRegionSnapshot();
  const weather = useAsync(
    () => fetchAgriWeather(state.region, state.location?.bounds),
    [state.region, state.location?.bounds],
    60 * 60 * 1000,
  );

  const c = snap.data?.current;
  const days = weather.data;
  const today = days?.[days.length - 1];
  const spread = c ? round(c.temp - c.dewPoint, 1) : null;
  const dew = spread != null ? dewCondition(spread) : null;

  const advisories = useMemo(() => {
    if (!c || !today) return [];
    return buildAdvisories(crop, {
      tMin: today.tMin,
      tMean: round((today.tMin + today.tMax) / 2, 1),
      humidity: c.humidity,
      spread,
      fogHours: today.fogHours,
    }).sort(bySeverityDesc);
  }, [crop, c, today, spread]);

  const alerts = state.alerts.filter((a) => a.category === 'agri' && inRegion(a, state.region));
  const cropMeta = CROPS.find((x) => x.id === crop);
  const loading = snap.loading || weather.loading;

  return (
    <>
      <PageHeader title="AgriFog" description="Crop-specific weather risks and farming guidance." />

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">Your crop</p>
          <p className="text-xs text-fg-3">Growth stage assumed: {cropMeta.stage}</p>
        </div>
        <div className="overflow-x-auto">
          <Segmented label="Crop" value={crop} onChange={setCrop} options={CROPS.map((x) => ({ value: x.id, label: x.label }))} />
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading || !c ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[94px] rounded-xl" />)
        ) : (
          <>
            <MetricTile className="bg-card" icon={Thermometer} label="Temperature" value={c.temp} unit="°C" status={`Low today ${today.tMin} °C`} />
            <MetricTile className="bg-card" icon={Droplets} label="Humidity" value={c.humidity} unit="%" status={c.humidity >= 90 ? 'Very humid' : 'Humid'} />
            <MetricTile className="bg-card" icon={Snowflake} label="Dew conditions" value={dew.label} status={`Dew point ${c.dewPoint} °C, spread ${spread} °C`} statusClass={SEVERITY_META[dew.severity].text} />
            <MetricTile className="bg-card" icon={CloudFog} label="Fog hours, last day" value={today.fogHours} unit="h" status={today.fogHours >= 8 ? 'Long foggy spell' : 'Short spells'} />
          </>
        )}
      </div>
      {snap.data && <div className="mt-2"><SourceNote source={snap.data.source} at={snap.data.observedAt} /></div>}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader title={`${cropMeta.label} risk advisories`} description="Based on today's weather thresholds" />
          <div className="space-y-3 px-4 pb-4">
            {loading ? (
              <Skeleton className="h-40" />
            ) : advisories.length ? (
              advisories.map((a) => <AdvisoryCard key={a.id} advisory={a} />)
            ) : (
              <EmptyState icon={CircleCheck} title={`No weather risks for ${cropMeta.label.toLowerCase()} today`} description="Conditions are within normal ranges. Keep to your usual field routine." />
            )}
            <p className="flex gap-2 rounded-md bg-elevated/60 p-3 text-xs text-fg-2">
              <Info className="size-4 shrink-0 text-primary" />
              Advisories describe weather that can favour a problem. They are not a diagnosis. Check your field and confirm with your local agriculture office or Krishi Vigyan Kendra before spraying.
            </p>
          </div>
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <Card>
            <CardHeader title="Farming recommendations" description={`General winter practice for ${cropMeta.label.toLowerCase()}`} />
            <ul className="space-y-3 px-4 pb-4">
              {RECOMMENDATIONS[crop].map((r) => (
                <li key={r.title} className="flex gap-3">
                  <Sprout className="mt-0.5 size-4 shrink-0 text-teal" />
                  <div>
                    <p className="text-sm font-medium">{r.title}</p>
                    <p className="text-xs text-fg-2">{r.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="flex-1">
            <CardHeader title="Regional agricultural alerts" />
            <div className="border-t border-line">
              <AlertList alerts={alerts} loading={state.loading} limit={4} dense />
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader title="Weather trend, last 7 days" description="Daily minimum and maximum temperature, °C" />
          <div className="h-56 px-2 pb-4">
            {loading || !days ? (
              <Skeleton className="mx-2 h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={days} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...AXIS} />
                  <YAxis {...AXIS} width={32} axisLine={false} />
                  <Tooltip {...TOOLTIP} formatter={(v, n) => [`${v} °C`, n]} />
                  <Legend iconType="plainline" wrapperStyle={{ fontSize: 12, color: '#94A3B8' }} />
                  <Line name="Maximum" dataKey="tMax" stroke="#FBBF24" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
                  <Line name="Minimum" dataKey="tMin" stroke="#38BDF8" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader title="Fog hours per day" description="Hours with visibility under 1 km" />
          <div className="h-56 px-2 pb-4">
            {loading || !days ? (
              <Skeleton className="mx-2 h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={days} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...AXIS} />
                  <YAxis {...AXIS} width={28} axisLine={false} />
                  <Tooltip {...TOOLTIP} cursor={{ fill: '#202D40' }} formatter={(v) => [`${v} h`, 'Fog']} />
                  <Bar dataKey="fogHours" fill="#2DD4BF" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card className="h-[320px] lg:col-span-4 lg:h-auto lg:min-h-[300px]">
          <HazardMap title="Crop risk map" layers={['agri']} defaultLayer="agri" liveArea={snap.data?.liveArea} />
        </Card>
      </div>
    </>
  );
}
