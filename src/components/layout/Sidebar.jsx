import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NAV_MAIN, NAV_SYSTEM } from './nav';
import { LogoMark } from './Logo';
import { useAppState } from '@/state/AppState';
import { cn } from '@/lib/utils';

function NavItem({ item, collapsed, badge }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex h-9 items-center gap-3 rounded-md px-2.5 text-sm transition-colors',
          isActive ? 'bg-selected text-fg' : 'text-fg-2 hover:bg-elevated/70 hover:text-fg',
          collapsed && 'justify-center px-0',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-primary" />}
          <Icon className={cn('size-[18px] shrink-0', isActive && 'text-primary')} />
          {!collapsed && <span className="flex-1">{item.label}</span>}
          {!collapsed && badge > 0 && (
            <span className="rounded-sm bg-critical/15 px-1.5 text-2xs font-medium text-critical tabular-nums">{badge}</span>
          )}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ collapsed, onToggle }) {
  const { state } = useAppState();
  const unread = state.alerts.filter((a) => !a.read).length;

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-sidebar md:flex',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      <div className={cn('flex h-14 items-center gap-2.5 border-b border-line', collapsed ? 'justify-center' : 'px-4')}>
        <LogoMark />
        {!collapsed && (
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">WinterShield</p>
            <p className="text-2xs text-fg-3">Winter Intelligence System</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Main">
        <div className="space-y-1">
          {!collapsed && <p className="px-2.5 pb-1 text-2xs text-fg-3">Monitoring</p>}
          {NAV_MAIN.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} />
          ))}
        </div>
        <div className="space-y-1">
          {!collapsed && <p className="px-2.5 pb-1 text-2xs text-fg-3">System</p>}
          {NAV_SYSTEM.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} badge={item.to === '/alerts' ? unread : 0} />
          ))}
        </div>
      </nav>

      <div className="border-t border-line p-3">
        <button
          type="button"
          onClick={onToggle}
          className={cn('mb-2 flex h-8 w-full items-center gap-3 rounded-md px-2.5 text-xs text-fg-3 hover:bg-elevated hover:text-fg', collapsed && 'justify-center px-0')}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          {!collapsed && 'Collapse'}
        </button>
        <NavLink
          to="/settings"
          className={cn('flex items-center gap-2.5 rounded-md p-1.5 hover:bg-elevated', collapsed && 'justify-center')}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-selected text-xs font-medium text-primary">
            {state.settings.name.split(' ').map((n) => n[0]).join('')}
          </span>
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm">{state.settings.name}</span>
              <span className="block truncate text-2xs text-fg-3">{state.settings.role}</span>
            </span>
          )}
        </NavLink>
      </div>
    </aside>
  );
}
