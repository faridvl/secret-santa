'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Modal } from '@/components/common/modal/modal';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { TEXT } from '@/static/texts/i18n';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  /** Segundo párrafo, para una advertencia aparte de la descripción. */
  detail?: string;
  confirmLabel: string;
  /** Por defecto "Cancelar". */
  cancelLabel?: string;
  /** El foco inicial va al botón de confirmar y no a la X de cerrar. */
  focusConfirm?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmación de una acción: la principal arriba en móvil, "Cancelar" debajo. */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  detail,
  confirmLabel,
  cancelLabel,
  focusConfirm = false,
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button variant={ButtonVariant.GHOST} onClick={onCancel} disabled={isLoading}>
            {cancelLabel ?? t(TEXT.GENERAL.BUTTONS.CANCEL)}
          </Button>
          <Button
            onClick={onConfirm}
            isLoading={isLoading}
            data-initial-focus={focusConfirm ? '' : undefined}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <Typography variant={TypographyVariant.BODY}>{description}</Typography>
        {detail && <Typography variant={TypographyVariant.BODY}>{detail}</Typography>}
      </div>
    </Modal>
  );
};
