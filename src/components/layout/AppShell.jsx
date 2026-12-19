import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { Toaster } from './Toaster';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

export function AppShell() {
  const isLarge = useMediaQuery('(min-width: 1280px)');
  const [collapsed, setCollapsed] = useState(!isLarge);
  const { pathname } = useLocation();

  useEffect(() => {
    setCollapsed(!isLarge);
  }, [isLarge]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-dvh">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className={cn('flex min-h-dvh flex-col pb-16 md:pb-0', collapsed ? 'md:pl-16' : 'md:pl-60')}>
        <Header />
        <main className="flex-1 px-4 py-5 md:px-6">
          <Outlet />
        </main>
      </div>
      <MobileNav />
      <Toaster />
    </div>
  );
}
