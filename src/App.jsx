import { Route, Routes } from 'react-router-dom';
import { AppStateProvider } from '@/state/AppState';
import { AppShell } from '@/components/layout/AppShell';
import Overview from '@/pages/Overview';
import FogSOS from '@/pages/FogSOS';
import AgriFog from '@/pages/AgriFog';
import AirGuard from '@/pages/AirGuard';
import ColdSOS from '@/pages/ColdSOS';
import Alerts from '@/pages/Alerts';
import Settings from '@/pages/Settings';
import NotFound from '@/pages/NotFound';

export default function App() {
  return (
    <AppStateProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Overview />} />
          <Route path="fogsos" element={<FogSOS />} />
          <Route path="agrifog" element={<AgriFog />} />
          <Route path="airguard" element={<AirGuard />} />
          <Route path="coldsos" element={<ColdSOS />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AppStateProvider>
  );
}
