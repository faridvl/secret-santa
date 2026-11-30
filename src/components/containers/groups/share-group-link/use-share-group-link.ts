'use client';

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buildWhatsappUrl, toAbsoluteLink } from '@/shared/navigation/absolute-link';
import { routesApp } from '@/shared/navigation/routes';
import { TEXT } from '@/static/texts/i18n';

export function useShareGroupLink(slug: string, groupName: string) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const { link, whatsappUrl } = useMemo(() => {
    const absoluteLink = toAbsoluteLink(routesApp.group(slug));
    const message = t(TEXT.SHARE.WHATSAPP_MESSAGE, { name: groupName, link: absoluteLink });
    return { link: absoluteLink, whatsappUrl: buildWhatsappUrl(message) };
  }, [slug, groupName, t]);

  return { link, whatsappUrl, isOpen, toggle: () => setIsOpen((current) => !current) };
}
