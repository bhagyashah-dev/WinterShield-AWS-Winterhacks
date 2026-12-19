import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CloudFog, Wind, Sprout, LifeBuoy, Thermometer, Droplets, Eye, Plus } from 'lucide-react';
import { useAppState } from '@/state/AppState';
import { useRegionSnapshot } from '@/hooks/useRegionSnapshot';
import { inRegion } from '@/data/regions';
import { aqiBand, PM_STANDARD } from '@/lib/aqi';
import { countBySeverity, bySeverityDesc, worstSeverity, SEVERITY_META } from '@/lib/severity';
import { fogClass } from '@/lib/weather';
import { formatVisibility } from '@/lib/format';
import { Card, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/misc';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { KpiCard, SeverityBar } from '@/components/dashboard/KpiCard';
import { MetricTile } from '@/components/dashboard/MetricTile';
import { AlertList } from '@/components/dashboard/AlertList';
import { ReportList } from '@/components/dashboard/ReportList';
import { TrendChart } from '@/components/dashboard/TrendChart';
import { LocationsTable } from '@/components/dashboard/LocationsTable';
import { SourceNote } from '@/components/dashboard/SourceNote';
import { HazardMap } from '@/components/map/HazardMap';

const ACTIVE = (i) => i.severity === 'critical' || i.severity === 'warning';

export default function Overview() {
  const { state, mapItems } = useAppState();
  const snap = useRegionSnapshot();
  const [focusId, setFocusId] = useState(null);
  const mapRef = useRef(null);
  const loading = state.loading;

  const local = useMemo(() => mapItems.filter((i) => inRegion(i, state.region)), [mapItems, state.region]);
  const fog = local.filter((i) => i.category === 'fog' && i.kind === 'sensor');
  const agri = local.filter((i) => i.category === 'agri' && i.severity !== 'normal');
  const requests = state.requests.filter((r) => inRegion(r, state.region));
  const activeReq = requests.filter((r) => r.status !== 'resolved');
  const urgentReq = activeReq.filter((r) => r.urgency === 'critical');
  const alerts = state.alerts.filter((a) => inRegion(a, state.region)).sort((a, b) => new Date(b.issuedAt) - new Date(a.issuedAt));
  const reports = state.reports.filter((r) => inRegion(r, state.region)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const affected = local.filter((i) => i.kind === 'sensor' && i.severity !== 'normal').sort(bySeverityDesc).slice(0, 8);

  const c = snap.data?.current;
  const band = c ? aqiBand(c.aqi) : null;
  const vis = c ? formatVisibility(c.visibility) : null;
  const fogActive = fog.filter(ACTIVE);
  const denseCount = fog.filter((f) => f.severity === 'critical').length;

  const focus = (id) => {
    setFocusId(null);
    requestAnimationFrame(() => setFocusId(id));
    mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <PageHeader
        title="WinterShield Overview"
        description="Environmental intelligence and community safety monitoring."
        actions={
          <>
            <Button asChild size="sm">
              <Link to="/fogsos?report=1"><Plus /> Report fog</Link>
            </Button>
            <Button asChild size="sm" variant="primary">
              <Link to="/coldsos?request=1"><LifeBuoy /> Request assistance</Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          to="/fogsos" loading={loading} icon={CloudFog} label="Active fog alerts"
          value={fogActive.length}
          severity={worstSeverity(fog)}
          description={denseCount ? `${denseCount} road ${denseCount === 1 ? 'stretch' : 'stretches'} under 50 m visibility.` : 'No dense fog on monitored roads.'}
          indicator={<SeverityBar counts={countBySeverity(fog)} />}
        />
        <KpiCard
          to="/airguard" loading={loading || snap.loading} icon={Wind} label="Air Quality Index"
          value={c?.aqi}
          severity={band?.severity} badgeLabel={band?.label}
          description={c && `PM2.5 at ${c.pm25} µg/m³, ${(c.pm25 / PM_STANDARD.pm25).toFixed(1)}× the 24-hour standard.`}
          indicator={c && <AqiMiniScale aqi={c.aqi} />}
        />
        <KpiCard
          to="/agrifog" loading={loading} icon={Sprout} label="Agricultural risk alerts"
          value={agri.length}
          severity={worstSeverity(agri)}
          description={agri[0] ? `${[...agri].sort(bySeverityDesc)[0].title} in ${[...agri].sort(bySeverityDesc)[0].area.split(',')[0]}.` : 'No crop risks flagged.'}
          indicator={<SeverityBar counts={countBySeverity(agri)} />}
        />
        <KpiCard
          to="/coldsos" loading={loading} icon={LifeBuoy} label="Active ColdSOS requests"
          value={activeReq.length}
          severity={urgentReq.length ? 'critical' : activeReq.length ? 'warning' : 'normal'}
          badgeLabel={urgentReq.length ? `${urgentReq.length} urgent` : undefined}
          description={`${activeReq.reduce((s, r) => s + r.people, 0)} people waiting for help. ${requests.filter((r) => r.status === 'resolved').length} resolved today.`}
          indicator={<RequestBar requests={requests} />}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="h-[460px] lg:col-span-8 lg:h-[600px]" ref={mapRef}>
          <HazardMap focusId={focusId} legendOpen />
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-4 lg:h-[600px]">
          <Card>
            <CardHeader title="Current conditions" description={snap.data ? undefined : 'Loading readings'} />
            <div className="grid grid-cols-2 gap-2 px-4">
              {snap.loading || !c ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[86px]" />)
              ) : (
                <>
                  <MetricTile icon={Thermometer} label="Temperature" value={c.temp} unit="°C" delta={c.delta.temp} deltaUnit="°" status={`Dew point ${c.dewPoint} °C`} />
                  <MetricTile icon={Droplets} label="Humidity" value={c.humidity} unit="%" delta={c.delta.humidity} deltaUnit="%" status={c.humidity >= 90 ? 'Near saturation' : 'Humid'} />
                  <MetricTile icon={Wind} label="AQI" value={c.aqi} delta={c.delta.aqi} status={band.label} statusClass={SEVERITY_META[band.severity].text} />
                  <MetricTile icon={Eye} label="Visibility" value={vis.value} unit={vis.unit} delta={c.delta.visibility} deltaUnit=" m" status={fogClass(c.visibility).label} statusClass={SEVERITY_META[fogClass(c.visibility).severity].text} />
                </>
              )}
            </div>
            <div className="px-4 py-3">{snap.data && <SourceNote source={snap.data.source} at={snap.data.observedAt} />}</div>
          </Card>

          <Card className="flex min-h-0 flex-1 flex-col">
            <CardHeader
              title="Recent alerts"
              action={<Link to="/alerts" className="text-xs font-medium text-primary hover:underline">View all</Link>}
            />
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-line">
              <AlertList alerts={alerts} loading={loading} limit={8} dense />
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader title="Environmental trends" description="Last 24 hours, hourly. Hover to compare the same hour across measures." />
          <div className="px-4 pb-4">
            {snap.loading || !snap.data ? <Skeleton className="h-[270px]" /> : <TrendChart data={snap.data.hourly} />}
          </div>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader
            title="Community reports"
            description="Submitted by people in the area"
            action={<Link to="/fogsos" className="text-xs font-medium text-primary hover:underline">View all</Link>}
          />
          <div className="border-t border-line">
            <ReportList reports={reports} loading={loading} limit={4} />
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Affected locations" description="Highest severity first. Select a row to show it on the map." />
        <LocationsTable rows={affected} loading={loading} onSelect={focus} />
      </Card>
    </>
  );
}

function AqiMiniScale({ aqi }) {
  const pct = Math.min(aqi / 500, 1) * 100;
  return (
    <div className="relative">
      <div className="flex h-1 gap-0.5 overflow-hidden rounded-full">
        {['#34D399', '#2DD4BF', '#FBBF24', '#FB923C', '#F87171', '#DC2626'].map((c, i) => (
          <span key={c} className="flex-1" style={{ background: c, flexGrow: i === 2 ? 2 : 1 }} />
        ))}
      </div>
      <span className="absolute -top-1 h-3 w-0.5 rounded-full bg-fg" style={{ left: `calc(${pct}% - 1px)` }} aria-hidden />
    </div>
  );
}

function RequestBar({ requests }) {
  const counts = {
    critical: requests.filter((r) => r.status === 'open').length,
    warning: requests.filter((r) => r.status === 'accepted' || r.status === 'in_progress').length,
    normal: requests.filter((r) => r.status === 'resolved').length,
  };
  return (
    <div className="space-y-1.5">
      <SeverityBar counts={counts} />
      <p className="flex gap-3 text-2xs text-fg-3 tabular-nums">
        <span>{counts.critical} open</span>
        <span>{counts.warning} in hand</span>
        <span>{counts.normal} resolved</span>
      </p>
    </div>
  );
}
