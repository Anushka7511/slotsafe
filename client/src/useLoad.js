import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

/** Fetches a path and exposes data, error and reload. Ignores stale responses. */
export function useLoad(path) {
  const [state, setState] = useState({ data: null, error: '', path: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    let current = true;
    api(path)
      .then((data) => current && setState({ data, error: '', path }))
      .catch((e) => current && setState({ data: null, error: e.message, path }));
    return () => { current = false; };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const fresh = state.path === path;
  return { data: fresh ? state.data : null, error: fresh ? state.error : '', reload };
}
