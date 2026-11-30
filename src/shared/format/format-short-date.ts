const DATE_LOCALE = 'es-CR';

interface FormatShortDateOptions {
  withYear?: boolean;
}

/**
 * `2026-12-24` -> `24 dic` (o `24 dic 2026`). La fecha es de calendario, sin hora: se lee en UTC
 * para que la zona horaria del navegador no la corra un día.
 */
export function formatShortDate(isoDate: string, { withYear = false }: FormatShortDateOptions = {}): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  const formatted = new Intl.DateTimeFormat(DATE_LOCALE, {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(date);
  return formatted.replace(/\./g, '');
}
