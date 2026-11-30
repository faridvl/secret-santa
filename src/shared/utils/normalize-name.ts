const COMBINING_MARKS = /\p{M}/gu;
const WHITESPACE_RUNS = /\s+/g;

/** Clave para comparar nombres: sin mayúsculas, tildes ni espacios de sobra ("Ána " = "ana"). */
export function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(WHITESPACE_RUNS, ' ')
    .trim();
}
