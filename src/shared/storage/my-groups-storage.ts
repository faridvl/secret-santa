export const MY_GROUPS_STORAGE_KEY = 'secret-santa:my-groups';
export const MY_GROUPS_MAX = 50;
export const MY_GROUPS_CHANGE_EVENT = 'secret-santa:my-groups-change';

export interface SavedGroup {
  token: string;
  slug: string;
  name: string;
  savedAt: number;
}

export type SavedGroupInput = Omit<SavedGroup, 'savedAt'>;

function isSavedGroup(value: unknown): value is SavedGroup {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.token === 'string' &&
    typeof item.slug === 'string' &&
    typeof item.name === 'string' &&
    typeof item.savedAt === 'number'
  );
}

/** Interpreta el texto guardado; cualquier dato dañado da una lista vacía. */
export function parseSavedGroups(raw: string | null): SavedGroup[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedGroup) : [];
  } catch {
    return [];
  }
}

/** Pone el grupo de primero y sin duplicar por token; respeta el tope. */
export function upsertSavedGroup(
  groups: SavedGroup[],
  input: SavedGroupInput,
  savedAt: number,
): SavedGroup[] {
  const others = groups.filter((group) => group.token !== input.token);
  return [{ ...input, savedAt }, ...others].slice(0, MY_GROUPS_MAX);
}

export function removeSavedGroup(groups: SavedGroup[], token: string): SavedGroup[] {
  return groups.filter((group) => group.token !== token);
}

export function readMyGroupsRaw(): string | null {
  try {
    return window.localStorage.getItem(MY_GROUPS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeMyGroups(groups: SavedGroup[]): void {
  try {
    window.localStorage.setItem(MY_GROUPS_STORAGE_KEY, JSON.stringify(groups));
    window.dispatchEvent(new Event(MY_GROUPS_CHANGE_EVENT));
  } catch {
    // Sin almacenamiento disponible (modo privado o cuota): la lista simplemente no se guarda.
  }
}

export function saveMyGroup(input: SavedGroupInput): void {
  const current = parseSavedGroups(readMyGroupsRaw());
  writeMyGroups(upsertSavedGroup(current, input, Date.now()));
}

export function forgetMyGroup(token: string): void {
  const current = parseSavedGroups(readMyGroupsRaw());
  if (current.some((group) => group.token === token)) {
    writeMyGroups(removeSavedGroup(current, token));
  }
}
