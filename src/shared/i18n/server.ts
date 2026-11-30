import { createInstance, type TFunction } from 'i18next';
import { I18N_OPTIONS } from './i18n-config';

const serverI18n = createInstance();
serverI18n.init(I18N_OPTIONS);

/**
 * `t()` para Server Components, metadata y route handlers, donde no se puede
 * usar `useTranslation`. Instancia propia, separada de la global del cliente.
 */
export function getT(): TFunction {
  return serverI18n.t;
}
