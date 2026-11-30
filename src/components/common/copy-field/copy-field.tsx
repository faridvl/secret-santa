'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Copy } from 'lucide-react';
import { inputBaseClasses } from '@/components/common/input/form-field';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useCopyToClipboard } from '@/shared/hooks/use-copy-to-clipboard';
import { TEXT } from '@/static/texts/i18n';
import { tailwind } from '@/utils/tailwind-utils';

interface CopyFieldProps {
  id: string;
  label: string;
  value: string;
  className?: string;
}

/** Texto de solo lectura con un botón de copiar al lado. */
export const CopyField: React.FC<CopyFieldProps> = ({ id, label, value, className }) => {
  const { t } = useTranslation();
  const copyToClipboard = useCopyToClipboard();

  return (
    <div className={tailwind('flex flex-col gap-1.5', className)}>
      <label htmlFor={id}>
        <Typography variant={TypographyVariant.HELPER} inline>
          {label}
        </Typography>
      </label>
      <div className="relative">
        <input
          id={id}
          readOnly
          value={value}
          onFocus={(event) => event.currentTarget.select()}
          className={tailwind(inputBaseClasses, 'truncate pr-12')}
        />
        <button
          type="button"
          onClick={() => copyToClipboard(value)}
          aria-label={t(TEXT.SHARE.COPY_ARIA)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-ink-500 hover:text-brand"
        >
          <Copy className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
};
