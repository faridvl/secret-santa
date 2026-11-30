'use client';

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { TEXT } from '@/static/texts/i18n';

/** Copia un texto y avisa con un toast; si el navegador lo niega, avisa que se copie a mano. */
export function useCopyToClipboard() {
  const { t } = useTranslation();

  return useCallback(
    async (value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        toast.success(t(TEXT.GENERAL.COPY.SUCCESS));
      } catch {
        toast.error(t(TEXT.GENERAL.COPY.ERROR));
      }
    },
    [t],
  );
}
