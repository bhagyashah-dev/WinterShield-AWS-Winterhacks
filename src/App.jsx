import { Route, Routes } from 'react-router-dom';
import { AppStateProvider } from '@/state/AppState';
import { AppShell } from '@/components/layout/AppShell';
import Overview from '@/pages/Overview';
import NotFound from '@/pages/NotFound';

export default function App() {
  return (
    <AppStateProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Overview />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AppStateProvider>
  );
}
