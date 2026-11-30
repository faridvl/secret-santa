const NAME_SORT_LOCALE = 'es';

/** Orden único de nombres en el panel: lista y selects deben coincidir. */
export function sortByName<T extends { name: string }>(participants: readonly T[]): T[] {
  return [...participants].sort((first, second) =>
    first.name.localeCompare(second.name, NAME_SORT_LOCALE),
  );
}
