import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LifeBuoy, Siren, HandHelping, CircleCheck, Plus, Inbox, Building2, Clock } from 'lucide-react';
import { useAppState } from '@/state/AppState';
import { getRegion, inRegion } from '@/data/regions';
import { ASSISTANCE_CATEGORIES } from '@/data/coldsos';
import { Card, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/form';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { HazardMap } from '@/components/map/HazardMap';
import { RequestCard } from '@/features/coldsos/RequestCard';
import { RequestAssistanceDialog } from '@/features/coldsos/RequestAssistanceDialog';

const URGENCY_RANK = { critical: 0, high: 1, moderate: 2 };
const STATUS_RANK = { open: 0, accepted: 1, in_progress: 2, resolved: 3 };

function distanceKm([lat1, lng1], [lat2, lng2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export default function ColdSOS() {
  const { state } = useAppState();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(params.get('request') === '1');
  const [filter, setFilter] = useState('active');

  useEffect(() => {
    if (params.get('request')) setParams({}, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const region = getRegion(state.region);
  const requests = state.requests.filter((r) => inRegion(r, state.region));
  const active = requests.filter((r) => r.status !== 'resolved');
  const urgent = active.filter((r) => r.urgency === 'critical');
  const resolved = requests.filter((r) => r.status === 'resolved');
  const volunteers = state.region === 'all' ? Object.values(state.volunteers).reduce((a, b) => a + b, 0) : state.volunteers[state.region] ?? 0;

  const list = useMemo(() => {
    const base =
      filter === 'active' ? active : filter === 'open' ? requests.filter((r) => r.status === 'open') : filter === 'resolved' ? resolved : requests;
    return [...base].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency]);
  }, [filter, requests, active, resolved]);

  const ngos = state.ngos
    .filter((n) => inRegion(n, state.region))
    .map((n) => ({ ...n, distance: distanceKm(region.center, [n.lat, n.lng]) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 12);

  const catLabel = (id) => ASSISTANCE_CATEGORIES.find((c) => c.id === id)?.label;

  return (
    <>
      <PageHeader
        title="ColdSOS"
        description="Emergency cold-weather assistance and volunteer coordination."
        actions={<Button variant="primary" size="sm" onClick={() => setOpen(true)}><Plus /> Request assistance</Button>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard loading={state.loading} icon={LifeBuoy} label="Active requests" value={active.length} severity={active.length ? 'warning' : 'normal'} badgeLabel={active.length ? 'Needs help' : 'Clear'} description={`${active.reduce((s, r) => s + r.people, 0)} people waiting or being helped.`} />
        <KpiCard loading={state.loading} icon={Siren} label="Urgent requests" value={urgent.length} severity={urgent.length ? 'critical' : 'normal'} badgeLabel={urgent.length ? 'Within the hour' : 'None'} description="Needed within the hour." />
        <KpiCard loading={state.loading} icon={HandHelping} label="Available volunteers" value={volunteers} severity="advisory" badgeLabel="On call" description="Drops when a volunteer accepts a request." />
        <KpiCard loading={state.loading} icon={CircleCheck} label="Resolved requests" value={resolved.length} severity="normal" badgeLabel="Today" description={`${resolved.reduce((s, r) => s + r.people, 0)} people helped today.`} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="flex flex-col lg:col-span-7 lg:h-[640px]">
          <CardHeader
            title="Assistance requests"
            description="Move a request through each step as help arrives."
            action={null}
          />
          <div className="overflow-x-auto px-4 pb-3">
            <Segmented
              label="Filter requests"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'active', label: 'Active', count: active.length },
                { value: 'open', label: 'Open', count: requests.filter((r) => r.status === 'open').length },
                { value: 'resolved', label: 'Resolved', count: resolved.length },
                { value: 'all', label: 'All', count: requests.length },
              ]}
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto border-t border-line">
            {state.loading ? (
              <div className="space-y-3 p-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
            ) : list.length ? (
              <ul className="divide-y divide-line">{list.map((r) => <RequestCard key={r.id} request={r} />)}</ul>
            ) : (
              <EmptyState icon={Inbox} title="No requests in this view" description="When someone asks for help in this area it will appear here." action={<Button size="sm" className="mt-2" onClick={() => setOpen(true)}>Request assistance</Button>} />
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-5 lg:h-[640px]">
          <Card className="h-[360px] lg:h-auto lg:flex-1">
            <HazardMap title="Request map" layers={['emergency']} defaultLayer="emergency" />
          </Card>
          <Card className="lg:max-h-[300px] lg:overflow-y-auto">
            <CardHeader title="Nearby NGOs" description={`Distance from the centre of ${region.name}`} />
            {ngos.length ? (
              <ul className="divide-y divide-line border-t border-line">
                {ngos.map((n) => (
                  <li key={n.id} className="flex items-start gap-3 px-4 py-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-elevated"><Building2 className="size-4 text-teal" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium">{n.name}</p>
                        <span className="shrink-0 text-xs text-fg-3 tabular-nums">{n.distance.toFixed(1)} km</span>
                      </div>
                      <p className="text-xs text-fg-3">{n.area}{n.open24h && <span className="ml-2 inline-flex items-center gap-1"><Clock className="size-3" />Open 24 hours</span>}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {n.services.map((s) => (
                          <span key={s} className="rounded-sm bg-elevated px-1.5 py-0.5 text-2xs text-fg-2">{catLabel(s)}</span>
                        ))}
                        {n.capacity > 0 && (
                          <span className={`text-2xs ${n.available ? 'text-success' : 'text-critical'}`}>{n.available ? `${n.available} beds free` : 'Shelter full'}</span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Building2} title="No partner NGOs listed here" description="Try a wider location such as North India." />
            )}
          </Card>
        </div>
      </div>
      <p className="mt-3 text-2xs text-fg-3">Support locations are sourced from OpenStreetMap. Assistance requests remain demonstration data.</p>

      <RequestAssistanceDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
