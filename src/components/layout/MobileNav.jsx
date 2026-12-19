import { NavLink } from 'react-router-dom';
import { NAV_MAIN } from './nav';
import { cn } from '@/lib/utils';

export function MobileNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {NAV_MAIN.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn('flex h-14 flex-col items-center justify-center gap-1 text-2xs', isActive ? 'text-primary' : 'text-fg-3')
          }
        >
          <Icon className="size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
