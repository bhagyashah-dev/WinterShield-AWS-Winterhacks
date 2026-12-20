import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Search } from 'lucide-react';
import { PAGE_TITLES } from './nav';
import { LogoMark } from './Logo';
import { RegionSelect } from './RegionSelect';
import { useAppState } from '@/state/AppState';
import { DATA_MODE } from '@/services/api';
import { useAuth } from '@/state/Auth';
import { roleLabel } from '@/lib/permissions';

export function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { state } = useAppState();
  const { user, signOut } = useAuth();
  const initials = user.name.split(' ').map((n) => n[0]).join('').slice(0, 2);
  const [query, setQuery] = useState('');
  const unread = state.alerts.filter((a) => !a.read).length;
  const liveWeather = state.location?.source === 'browser' && state.locationStatus === 'ready';
  const dataLabel = DATA_MODE === 'api' ? 'API connected' : liveWeather ? 'Live weather' : 'Demo data';

  const onSignOut = () => {
    signOut();
    navigate('/login', { replace: true });
  };

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/alerts?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-canvas/95 px-4 backdrop-blur-sm md:px-6">
      <LogoMark className="size-7 md:hidden" />
      <h1 className="text-lg font-medium">{PAGE_TITLES[pathname] ?? 'WinterShield'}</h1>

      <div className="ml-auto flex items-center gap-2">
        <RegionSelect className="hidden w-48 md:block" id="header-region" />

        <form onSubmit={onSearch} role="search" className="relative hidden lg:block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-3" />
          <label htmlFor="global-search" className="sr-only">
            Search alerts and locations
          </label>
          <input
            id="global-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search alerts, places"
            className="h-9 w-56 rounded-md border border-line bg-card pr-3 pl-8 text-sm placeholder:text-fg-3 focus-visible:border-primary focus-visible:outline-none"
          />
        </form>

        <span
          className="hidden h-9 items-center gap-2 rounded-md border border-line px-3 text-xs text-fg-2 xl:inline-flex"
          title={
            DATA_MODE === 'api'
              ? 'Reports, alerts and requests come from the WinterShield API. Weather and AQI use Open-Meteo/CAMS.'
              : liveWeather
                ? 'Weather and AQI are live model data. Alerts, requests and hazards use demonstration data.'
                : 'All screens use demonstration data. No live sensors are connected.'
          }
        >
          <span className={`size-1.5 rounded-full ${DATA_MODE === 'api' || liveWeather ? 'bg-success' : 'bg-warning'}`} />
          {dataLabel}
        </span>

        <Link
          to="/alerts"
          className="relative grid size-9 place-items-center rounded-md text-fg-2 hover:bg-elevated hover:text-fg"
          aria-label={`Alerts, ${unread} unread`}
        >
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-critical px-1 text-[10px] font-semibold text-canvas tabular-nums">
              {unread}
            </span>
          )}
        </Link>

        <Link
          to="/settings"
          className="flex h-9 items-center gap-2 rounded-md pr-2 pl-1 hover:bg-elevated"
          title={`${user.name}, ${roleLabel(user.role)}`}
        >
          <span className="grid size-7 place-items-center rounded-full bg-selected text-2xs font-medium text-primary">{initials}</span>
          <span className="hidden text-left leading-tight lg:block">
            <span className="block text-xs text-fg">{user.name}</span>
            <span className="block text-2xs text-fg-3">{roleLabel(user.role)}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="grid size-9 place-items-center rounded-md text-fg-2 hover:bg-elevated hover:text-fg"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="size-[18px]" />
        </button>
      </div>
    </header>
  );
}
