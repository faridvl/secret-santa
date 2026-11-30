'use client';

import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { TEXT } from '@/static/texts/i18n';
import { tailwind } from '@/utils/tailwind-utils';

/** Un hijo con este atributo recibe el foco al abrir; sin él, el navegador elige el primero (la X). */
const INITIAL_FOCUS_SELECTOR = '[data-initial-focus]';

interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  /** Botones al pie, fuera del área con scroll; el último (la acción principal) va arriba en móvil. */
  footer?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/**
 * `<dialog>` nativo: el navegador ya resuelve el foco atrapado, Escape y el fondo inerte.
 * En móvil ocupa casi todo el ancho; el contenido hace scroll y el pie queda fijo.
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  title,
  onClose,
  footer,
  className,
  children,
}) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>(INITIAL_FOCUS_SELECTOR)?.focus();
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // Clic en el fondo: el evento llega al <dialog> mismo y no a su contenido.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={tailwind(
        'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-card bg-cream-50 p-0 shadow-xl backdrop:bg-ink-900/60',
        className,
      )}
    >
      {isOpen && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-cream-200 px-5 py-3">
            <Typography variant={TypographyVariant.SUBTITLE} className="truncate">
              {title}
            </Typography>
            <button
              type="button"
              onClick={onClose}
              aria-label={t(TEXT.GENERAL.BUTTONS.CLOSE)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-500 hover:bg-cream-200"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
          {footer && (
            <div className="flex flex-col-reverse gap-2 border-t border-cream-200 px-5 py-3 *:w-full">
              {footer}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
};
