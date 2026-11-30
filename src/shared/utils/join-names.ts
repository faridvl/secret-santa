import { sortByName } from '@/shared/utils/sort-participants';

const LIST_LOCALE = 'es';

/**
 * Une nombres en orden alfabético con "y": "Carla y Diego". Si pasan de `maxNames`, muestra
 * los primeros y cierra con `buildMoreLabel(restantes)` ("y 3 más").
 */
export function joinNames(
  names: readonly string[],
  maxNames: number,
  buildMoreLabel: (remaining: number) => string,
): string {
  const sortedNames = sortByName(names.map((name) => ({ name }))).map((item) => item.name);
  const formatter = new Intl.ListFormat(LIST_LOCALE, { style: 'long', type: 'conjunction' });
  if (sortedNames.length <= maxNames) return formatter.format(sortedNames);
  const shown = sortedNames.slice(0, maxNames);
  return formatter.format([...shown, buildMoreLabel(sortedNames.length - maxNames)]);
}
