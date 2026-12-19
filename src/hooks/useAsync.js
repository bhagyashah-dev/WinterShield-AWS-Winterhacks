import { useEffect, useState } from 'react';

/** Runs an async loader whenever deps change. Returns { data, loading, error }. */
export function useAsync(loader, deps, pollMs = 0) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    let alive = true;
    const load = () => {
      setState((s) => ({ ...s, loading: true, error: null }));
      loader()
        .then((data) => alive && setState({ data, loading: false, error: null }))
        .catch((error) => alive && setState({ data: null, loading: false, error }));
    };
    load();
    const timer = pollMs > 0 ? setInterval(load, pollMs) : null;
    return () => {
      alive = false;
      if (timer) clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
