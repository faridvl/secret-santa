'use client';

import { useEffect, useState } from 'react';

const DEFAULT_REFRESH_MS = 15_000;

/** Reloj en estado: la pantalla que depende de una hora límite se actualiza sola al vencer. */
export function useNow(refreshMs: number = DEFAULT_REFRESH_MS): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), refreshMs);
    return () => clearInterval(interval);
  }, [refreshMs]);

  return now;
}
