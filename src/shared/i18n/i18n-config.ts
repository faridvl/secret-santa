import type { InitOptions } from 'i18next';
import translationES from '@/static/texts/es.json';

export const DEFAULT_LANGUAGE = 'es';

/** Compartida por la instancia del cliente y la del servidor, para que nunca difieran. */
export const I18N_OPTIONS: InitOptions = {
  resources: {
    [DEFAULT_LANGUAGE]: { translation: translationES },
  },
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  returnNull: false,
  // Los recursos van en el bundle: inicializar sincrónico evita un primer render sin textos.
  initAsync: false,
  interpolation: {
    escapeValue: false,
  },
};
