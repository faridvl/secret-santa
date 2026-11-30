import { renderOgImage } from '@/components/common/og-card/render-og-image';
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE } from '@/components/common/og-card/og-card';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

export const alt = getT()(TEXT.GENERAL.APP_NAME);
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function Image() {
  const t = getT();
  return renderOgImage({
    eyebrow: null,
    title: t(TEXT.GENERAL.APP_NAME),
    subtitle: t(TEXT.OG.TAGLINE),
    footer: null,
  });
}
