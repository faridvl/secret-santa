import type { Metadata } from 'next';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

const OG_LOCALE = 'es_CR';

/** Un `openGraph` de página reemplaza al del layout, no se fusiona: por eso se arma completo cada vez. */
export function buildOpenGraph(
  title: string,
  description: string,
): NonNullable<Metadata['openGraph']> {
  return {
    title,
    description,
    siteName: getT()(TEXT.GENERAL.APP_NAME),
    locale: OG_LOCALE,
    type: 'website',
  };
}
