export const COSTA_RICA_TIME_ZONE = 'America/Costa_Rica';

/** Costa Rica no tiene horario de verano: el offset es fijo, así que sirve para armar el instante. */
const COSTA_RICA_UTC_OFFSET = '-06:00';
const LOCALE = 'es-CR';
const DATE_TIME_SEPARATOR = ', ';
const LOCAL_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const inputPartsFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: COSTA_RICA_TIME_ZONE,
});

const dayFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  timeZone: COSTA_RICA_TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: COSTA_RICA_TIME_ZONE,
});

/** `2026-12-10T18:00` (hora de Costa Rica, como lo da un `datetime-local`) -> instante ISO en UTC. */
export function costaRicaInputToIso(localValue: string): string | null {
  if (!LOCAL_INPUT_PATTERN.test(localValue)) return null;
  const instant = new Date(`${localValue}:00${COSTA_RICA_UTC_OFFSET}`);
  return Number.isNaN(instant.getTime()) ? null : instant.toISOString();
}

/** Instante ISO -> `2026-12-10T18:00` en hora de Costa Rica, sin importar la zona del navegador. */
export function isoToCostaRicaInput(iso: string): string {
  const parts = new Map(inputPartsFormatter.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parts.get('year')}-${parts.get('month')}-${parts.get('day')}T${parts.get('hour')}:${parts.get('minute')}`;
}

/** `2026-12-11T00:00:00.000Z` -> `10 de diciembre, 6:00 p. m.` */
export function formatCostaRicaDateTime(iso: string): string {
  const instant = new Date(iso);
  return `${dayFormatter.format(instant)}${DATE_TIME_SEPARATOR}${timeFormatter.format(instant)}`;
}
