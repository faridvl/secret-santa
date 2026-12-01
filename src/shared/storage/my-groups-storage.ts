export const MY_GROUPS_STORAGE_KEY = 'secret-santa:my-groups';
export const MY_GROUPS_MAX = 50;
export const MY_GROUPS_CHANGE_EVENT = 'secret-santa:my-groups-change';

export interface SavedGroup {
  /** Token de administrador; es null cuando el grupo solo se conoce como participante. */
  token: string | null;
  slug: string;
  name: string;
  savedAt: number;
}

export type SavedGroupInput = Omit<SavedGroup, 'token' | 'savedAt'> & { token?: string };

function isSavedGroup(value: unknown): value is SavedGroup {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    (typeof item.token === 'string' || item.token === null) &&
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

/** Pone el grupo de primero y sin duplicar por token ni por slug; respeta el tope. */
export function upsertSavedGroup(
  groups: SavedGroup[],
  input: SavedGroupInput,
  savedAt: number,
): SavedGroup[] {
  const isSame = (group: SavedGroup) =>
    group.slug === input.slug || (input.token !== undefined && group.token === input.token);
  const previous = groups.find(isSame);
  const token = input.token ?? previous?.token ?? null;
  const others = groups.filter((group) => !isSame(group));
  return [{ ...input, token, savedAt }, ...others].slice(0, MY_GROUPS_MAX);
}

export function removeSavedGroup(groups: SavedGroup[], token: string): SavedGroup[] {
  return groups.filter((group) => group.token !== token);
}

export function removeSavedGroupBySlug(groups: SavedGroup[], slug: string): SavedGroup[] {
  return groups.filter((group) => group.slug !== slug);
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

export function forgetMyGroupBySlug(slug: string): void {
  const current = parseSavedGroups(readMyGroupsRaw());
  if (current.some((group) => group.slug === slug)) {
    writeMyGroups(removeSavedGroupBySlug(current, slug));
  }
}

export function forgetMyGroup(token: string): void {
  const current = parseSavedGroups(readMyGroupsRaw());
  if (current.some((group) => group.token === token)) {
    writeMyGroups(removeSavedGroup(current, token));
  }
}
