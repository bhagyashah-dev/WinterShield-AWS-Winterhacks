import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BellOff, Building2, CheckCheck, MapPin, Search } from 'lucide-react';
import { useAppState } from '@/state/AppState';
import { inRegion } from '@/data/regions';
import { ASSISTANCE_CATEGORIES } from '@/data/coldsos';
import { CATEGORY_META } from '@/lib/categories';
import { SEVERITY_META, severityRank } from '@/lib/severity';
import { formatDateTime, timeAgo } from '@/lib/format';
import { nearestNgos } from '@/lib/ngos';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Segmented, Select } from '@/components/ui/form';
import { SeverityBadge, VerificationBadge } from '@/components/ui/badge';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { cn } from '@/lib/utils';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'fog', label: 'Fog' },
  { value: 'air', label: 'Air quality' },
  { value: 'agri', label: 'Agriculture' },
  { value: 'emergency', label: 'Emergency' },
];

export default function Alerts() {
  const { state, dispatch } = useAppState();
  const [params] = useSearchParams();
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const focus = params.get('focus');

  useEffect(() => {
    setQuery(params.get('q') ?? '');
  }, [params]);
  useEffect(() => {
    if (!focus || state.loading) return;
    dispatch({ type: 'alertRead', id: focus });
    document.getElementById(`alert-${focus}`)?.scrollIntoView({ block: 'center' });
  }, [focus, state.loading, dispatch]);

  const regional = state.alerts.filter((a) => inRegion(a, state.region));
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return regional
      .filter((a) => category === 'all' || a.category === category)
      .filter((a) => !unreadOnly || !a.read)
      .filter((a) => !q || `${a.title} ${a.description} ${a.location}`.toLowerCase().includes(q))
      .sort((a, b) => {
        if (sort === 'severity') return severityRank(b.severity) - severityRank(a.severity) || new Date(b.issuedAt) - new Date(a.issuedAt);
        const d = new Date(b.issuedAt) - new Date(a.issuedAt);
        return sort === 'oldest' ? -d : d;
      });
  }, [regional, category, unreadOnly, query, sort]);

  const unread = regional.filter((a) => !a.read).length;

  return (
    <>
      <PageHeader
        title="Alerts"
        description="Every alert across fog, air quality, agriculture and emergencies."
        actions={
          <Button size="sm" onClick={() => dispatch({ type: 'alertsAllRead' })} disabled={!unread}>
            <CheckCheck /> Mark all as read
          </Button>
        }
      />

      <Card className="mb-4 flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="overflow-x-auto">
          <Segmented
            label="Filter by category"
            value={category}
            onChange={setCategory}
            options={FILTERS.map((f) => ({ ...f, count: f.value === 'all' ? regional.length : regional.filter((a) => a.category === f.value).length }))}
          />
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2 lg:justify-end">
          <div className="relative min-w-48 flex-1 lg:max-w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-3" />
            <label htmlFor="alert-search" className="sr-only">Search alerts</label>
            <Input id="alert-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search alerts" className="pl-8" />
          </div>
          <label className="flex h-9 items-center gap-2 rounded-md border border-line px-3 text-sm text-fg-2">
            <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="accent-[#38BDF8]" />
            Unread only
          </label>
          <label htmlFor="alert-sort" className="sr-only">Sort alerts</label>
          <Select id="alert-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="w-40">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="severity">Highest severity</option>
          </Select>
        </div>
      </Card>

      <Card>
        {state.loading ? (
          <div className="space-y-3 p-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
        ) : list.length ? (
          <ul className="divide-y divide-line">
            {list.map((a) => {
              const cat = CATEGORY_META[a.category];
              const Icon = cat.icon;
              const request = a.category === 'emergency' ? state.requests.find((item) => item.id === a.hazardId) : null;
              const support = request
                ? nearestNgos(state.ngos, { lat: request.lat, lng: request.lng }, { service: request.category, limit: 3 })
                : [];
              return (
                <li
                  key={a.id}
                  id={`alert-${a.id}`}
                  className={cn('flex gap-4 px-4 py-4', a.id === focus && 'bg-selected/40')}
                  onClick={() => !a.read && dispatch({ type: 'alertRead', id: a.id })}
                >
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-md bg-elevated" style={{ color: SEVERITY_META[a.severity].color }}>
                    <Icon className="size-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                      <p className={cn('text-base', a.read ? 'text-fg-2' : 'font-medium text-fg')}>
                        {!a.read && <span className="mr-2 inline-block size-2 rounded-full bg-primary align-middle" aria-label="Unread" />}
                        {a.title}
                      </p>
                      <time dateTime={a.issuedAt} title={formatDateTime(a.issuedAt)} className="text-xs text-fg-3 tabular-nums">{timeAgo(a.issuedAt)}</time>
                    </div>
                    <p className="mt-1 max-w-3xl text-sm text-fg-2">{a.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-3">
                      <SeverityBadge severity={a.severity} />
                      <VerificationBadge status={a.verification} />
                      <span className="flex items-center gap-1"><MapPin className="size-3" />{a.location}</span>
                      <span>{cat.label}</span>
                      <Link to={cat.path} className="font-medium text-primary hover:underline">Open {cat.module}</Link>
                    </div>
                    {support.length > 0 && (
                      <div className="mt-3 rounded-md border border-line bg-elevated/40 p-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-fg">
                          <Building2 className="size-4 text-teal" />
                          Nearby support for {ASSISTANCE_CATEGORIES.find((item) => item.id === request.category)?.label ?? request.category}
                        </div>
                        <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                          {support.map((ngo) => (
                            <li key={ngo.id} className="min-w-0 rounded-md border border-line bg-card px-3 py-2">
                              <p className="truncate text-xs font-medium text-fg">{ngo.name}</p>
                              <p className="mt-1 text-2xs text-fg-3">{ngo.distance.toFixed(1)} km away{ngo.area ? ` · ${ngo.area}` : ''}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={BellOff} title="No alerts match these filters" description="Clear the search or choose another category." action={<Button size="sm" className="mt-2" onClick={() => { setCategory('all'); setQuery(''); setUnreadOnly(false); }}>Clear filters</Button>} />
        )}
      </Card>
    </>
  );
}
