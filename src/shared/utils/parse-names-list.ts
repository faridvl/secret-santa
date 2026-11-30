const NAME_SEPARATORS = /[\r\n,]+/;
const LEADING_BULLET = /^(?:\d+\s*[.)]|[-•*])\s*/;
const TRAILING_DOTS = /\.+$/;

/** Convierte un texto pegado (un nombre por línea o separados por comas) en una lista de nombres limpios. */
export function parseNamesList(text: string): string[] {
  return text
    .split(NAME_SEPARATORS)
    .map((item) => item.trim().replace(LEADING_BULLET, '').trim().replace(TRAILING_DOTS, '').trim())
    .filter((name) => name !== '');
}
