import { fetchRegionSnapshot } from '@/services/api';
import { useAppState } from '@/state/AppState';
import { useAsync } from './useAsync';

export function useRegionSnapshot() {
  const { state } = useAppState();
  return useAsync(() => fetchRegionSnapshot(state.region), [state.region]);
}
