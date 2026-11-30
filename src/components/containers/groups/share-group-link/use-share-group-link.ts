'use client';

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { buildWhatsappUrl, toAbsoluteLink } from '@/shared/navigation/absolute-link';
import { routesApp } from '@/shared/navigation/routes';
import { TEXT } from '@/static/texts/i18n';

export function useShareGroupLink(slug: string, groupName: string) {
  const { t } = useTranslation();

  return useMemo(() => {
    const link = toAbsoluteLink(routesApp.group(slug));
    const message = t(TEXT.SHARE.WHATSAPP_MESSAGE, { name: groupName, link });
    return { link, whatsappUrl: buildWhatsappUrl(message) };
  }, [slug, groupName, t]);
}
