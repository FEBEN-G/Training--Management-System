'use client';
import { useCallback, useEffect, useState } from 'react';

/** A filter that is kept in the address, so Back works and a filtered view can be bookmarked. */
export function useUrlState<T extends string = string>(key: string, initial: NoInfer<T>) {
  const [v, setV] = useState<T>(initial as T);
  useEffect(() => { const q = new URLSearchParams(window.location.search).get(key); if (q !== null) setV(q as T); }, [key]);
  const set = useCallback((next: T) => {
    setV(next);
    const u = new URL(window.location.href);
    if (next === initial) u.searchParams.delete(key); else u.searchParams.set(key, next);
    window.history.replaceState(window.history.state, '', u);
  }, [key, initial]);
  return [v, set] as const;
}
