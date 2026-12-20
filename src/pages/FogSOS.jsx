import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Eye, CloudFog, MessageSquareText, Gauge } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAppState } from '@/state/AppState';
import { useRegionSnapshot } from '@/hooks/useRegionSnapshot';
import { formatVisibility } from '@/lib/format';
import { countBySeverity, worstSeverity } from '@/lib/severity';
import { fogClass } from '@/lib/weather';
import { Card, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/misc';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { KpiCard, SeverityBar } from '@/components/dashboard/KpiCard';
import { AlertList } from '@/components/dashboard/AlertList';
import { ReportList } from '@/components/dashboard/ReportList';
import { LocationsTable } from '@/components/dashboard/LocationsTable';
import { SourceNote } from '@/components/dashboard/SourceNote';
import { AXIS, GRID, TOOLTIP } from '@/components/dashboard/chartTheme';
import { HazardMap } from '@/components/map/HazardMap';
import { ReportFogDialog } from '@/features/fogsos/ReportFogDialog';

export default function FogSOS() {
  const { state, mapItems, inArea } = useAppState();
  const snap = useRegionSnapshot();
  const [params, setParams] = useSearchParams();
  const [reportOpen, setReportOpen] = useState(params.get('report') === '1');
  const [focusId, setFocusId] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (params.get('report')) setParams({}, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const roads = useMemo(
    () => mapItems.filter((i) => i.category === 'fog' && i.kind === 'sensor' && inArea(i)).sort((a, b) => a.primary.value - b.primary.value),
    [mapItems, inArea],
  );
  const reports = state.reports.filter((r) => r.category === 'fog' && inArea(r)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const warnings = state.alerts.filter((a) => a.category === 'fog' && inArea(a));
  const lowest = roads.reduce((min, r) => Math.min(min, r.primary.value), Infinity);
  const avg = roads.length ? Math.round(roads.reduce((s, r) => s + r.primary.value, 0) / roads.length) : 0;
  const liveVisibility = snap.data?.current?.visibility;
  const areaVisibility = liveVisibility ?? (roads.length ? lowest : null);
  const areaShown = areaVisibility != null ? formatVisibility(areaVisibility) : { value: '—', unit: '' };
  const counts = countBySeverity(roads);

  const focus = (id) => {
    setFocusId(null);
    requestAnimationFrame(() => setFocusId(id));
    mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <PageHeader
        title="FogSOS"
        description="Road visibility monitoring and community fog reports."
        actions={<Button variant="primary" size="sm" onClick={() => setReportOpen(true)}><Plus /> Report fog</Button>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard loading={state.loading || snap.loading} icon={Eye} label="Area visibility" value={areaShown.value} unit={areaShown.unit} severity={fogClass(areaVisibility ?? 2000).severity} badgeLabel={fogClass(areaVisibility ?? 2000).label} description={liveVisibility != null ? `Live model visibility around ${state.location.name}.` : 'Lowest reading from road sensors.'} />
        <KpiCard loading={state.loading} icon={CloudFog} label="Roads under fog warning" value={counts.critical + counts.warning} severity={worstSeverity(roads)} description={`${counts.critical} dense and ${counts.warning} thick fog stretches.`} indicator={<SeverityBar counts={counts} />} />
        <KpiCard loading={state.loading} icon={Gauge} label="Average road visibility" value={roads.length ? avg : '—'} unit={roads.length ? 'm' : ''} severity={fogClass(avg || 2000).severity} badgeLabel={roads.length ? fogClass(avg).label : 'No sensors'} description={roads.length ? `Across ${roads.length} monitored road sensors.` : 'No monitored road sensors in this area yet.'} />
        <KpiCard loading={state.loading} icon={MessageSquareText} label="Community reports" value={reports.length} severity={reports.some((r) => r.verification !== 'verified') ? 'advisory' : 'normal'} badgeLabel={`${reports.filter((r) => r.verification === 'verified').length} verified`} description="Reports from drivers in the last few hours." />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="h-[440px] lg:col-span-8 lg:h-[560px]" ref={mapRef}>
          <HazardMap title="Fog map" layers={['fog']} defaultLayer="fog" focusId={focusId} liveArea={snap.data?.liveArea} legendOpen />
        </Card>
        <div className="flex flex-col gap-4 lg:col-span-4 lg:h-[560px]">
          <Card>
            <CardHeader title="Visibility, last 24 hours" description={snap.data?.liveArea ? `Live, around ${state.location.name}` : 'Regional average'} />
            <div className="h-40 px-2">
              {snap.loading || !snap.data ? (
                <Skeleton className="mx-2 h-full" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={snap.data.hourly} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fill-vis" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid {...GRID} />
                    <XAxis dataKey="label" {...AXIS} interval={5} />
                    <YAxis {...AXIS} width={40} axisLine={false} tickCount={4} />
                    <ReferenceLine y={200} stroke="#FBBF24" strokeDasharray="3 3" strokeOpacity={0.6} />
                    <Tooltip {...TOOLTIP} formatter={(v) => [`${v} m`, 'Visibility']} />
                    <Area dataKey="visibility" type="monotone" stroke="#38BDF8" strokeWidth={2} fill="url(#fill-vis)" dot={false} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="px-4 py-3">
              {snap.data && <SourceNote source={snap.data.source} at={snap.data.observedAt} />}
              <p className="mt-1 text-2xs text-fg-3">Dashed line marks 200 m, the thick-fog threshold.</p>
            </div>
          </Card>
          <Card className="flex min-h-0 flex-1 flex-col">
            <CardHeader title="Nearby warnings" />
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-line">
              <AlertList alerts={warnings} loading={state.loading} dense />
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader title="Affected road locations" description="Lowest visibility first. Select a row to show it on the map." />
          <LocationsTable rows={roads} loading={state.loading} onSelect={focus} readingLabel="Visibility" />
        </Card>
        <Card className="lg:col-span-4">
          <CardHeader title="Recent community reports" description="Confirm a report if you see the same conditions." />
          <div className="border-t border-line">
            <ReportList reports={reports} loading={state.loading} limit={6} allowConfirm />
          </div>
        </Card>
      </div>

      <ReportFogDialog open={reportOpen} onOpenChange={setReportOpen} />
    </>
  );
}
