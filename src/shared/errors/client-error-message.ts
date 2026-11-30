import { ApiError } from '@/shared/api/api-service-client';
import { TEXT } from '@/static/texts/i18n';

type Translate = (key: string) => string;

/** El texto del error ya viene en español desde el servidor; sin él (red caída, 500 sin JSON) va el genérico. */
export function getErrorMessage(error: unknown, t: Translate): string {
  if (error instanceof ApiError && error.message) return error.message;
  // fetch lanza TypeError cuando no hay red: no hay respuesta del servidor que traducir.
  if (error instanceof TypeError || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return t(TEXT.GENERAL.ERRORS.OFFLINE);
  }
  return t(TEXT.GENERAL.ERRORS.UNEXPECTED);
}
