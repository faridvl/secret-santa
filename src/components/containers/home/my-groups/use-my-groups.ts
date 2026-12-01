'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  forgetMyGroupBySlug,
  MY_GROUPS_CHANGE_EVENT,
  MY_GROUPS_STORAGE_KEY,
  parseSavedGroups,
  readMyGroupsRaw,
} from '@/shared/storage/my-groups-storage';

function subscribe(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === MY_GROUPS_STORAGE_KEY) onChange();
  };
  window.addEventListener(MY_GROUPS_CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(MY_GROUPS_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

const getServerSnapshot = (): string | null => null;

export function useMyGroups() {
  // El snapshot es el texto crudo (un valor estable); la lista se deriva de él.
  const raw = useSyncExternalStore(subscribe, readMyGroupsRaw, getServerSnapshot);
  const groups = useMemo(() => parseSavedGroups(raw), [raw]);
  const remove = useCallback((slug: string) => forgetMyGroupBySlug(slug), []);

  return { groups, remove };
}
