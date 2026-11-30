'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { TEXT } from '@/static/texts/i18n';

export enum PageStateKind {
  LOADING = 'LOADING',
  ERROR = 'ERROR',
  NOT_FOUND = 'NOT_FOUND',
}

interface PageStateProps {
  kind: PageStateKind;
  /** Título y descripción del estado `NOT_FOUND`, que cambian según la pantalla. */
  title?: string;
  description?: string;
  onRetry?: () => void;
}

/** Cargando, error o "no existe", centrado en la pantalla. */
export const PageState: React.FC<PageStateProps> = ({ kind, title, description, onRetry }) => {
  const { t } = useTranslation();

  if (kind === PageStateKind.LOADING) {
    return (
      <div
        role="status"
        className="flex min-h-[50dvh] flex-col items-center justify-center gap-3 text-center"
      >
        <Loader2 className="h-6 w-6 animate-spin text-brand" aria-hidden />
        <Typography variant={TypographyVariant.HELPER}>{t(TEXT.GENERAL.STATE.LOADING)}</Typography>
      </div>
    );
  }

  const isError = kind === PageStateKind.ERROR;

  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-3 text-center">
      <Typography variant={TypographyVariant.HEADER}>
        {isError ? t(TEXT.GENERAL.STATE.ERROR_TITLE) : title}
      </Typography>
      {!isError && description && (
        <Typography variant={TypographyVariant.BODY}>{description}</Typography>
      )}
      {isError && onRetry && (
        <Button variant={ButtonVariant.SECONDARY} onClick={onRetry}>
          {t(TEXT.GENERAL.BUTTONS.RETRY)}
        </Button>
      )}
    </div>
  );
};
