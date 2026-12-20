import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/state/Auth';
import { AppStateProvider } from '@/state/AppState';
import { AppShell } from '@/components/layout/AppShell';
import { RequireAuth } from '@/components/layout/RequireAuth';
import Login from '@/pages/Login';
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
    <AuthProvider>
      <AppStateProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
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
    </AuthProvider>
  );
}
