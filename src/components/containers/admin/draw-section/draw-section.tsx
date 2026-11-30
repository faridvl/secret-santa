'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Shuffle } from 'lucide-react';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Card } from '@/components/common/card/card';
import { ConfirmDialog } from '@/components/common/confirm-dialog/confirm-dialog';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useDrawSection } from '@/components/containers/admin/draw-section/use-draw-section';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

interface DrawSectionProps {
  token: string;
  group: AdminGroup;
  hasPendingParticipants: boolean;
}

export const DrawSection: React.FC<DrawSectionProps> = ({
  token,
  group,
  hasPendingParticipants,
}) => {
  const { t } = useTranslation();
  const {
    isDrawn,
    canDraw,
    draw,
    isDrawing,
    errorMessage,
    errorRef,
    isConfirmingDraw,
    pendingTitle,
    pendingDescription,
    pendingWarning,
    confirmDraw,
    cancelDraw,
    undo,
    isUndoing,
    isConfirmingUndo,
    askUndo,
    cancelUndo,
  } = useDrawSection(token, group);

  if (isDrawn) {
    return (
      <Card className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-pine-700">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          <Typography variant={TypographyVariant.SUBTITLE} as="h2" className="text-pine-700">
            {t(TEXT.ADMIN.DRAW.DONE_TITLE)}
          </Typography>
        </div>
        <Typography variant={TypographyVariant.BODY}>
          {t(TEXT.ADMIN.DRAW.DONE_DESCRIPTION)}
        </Typography>
        <Button variant={ButtonVariant.SECONDARY} onClick={askUndo}>
          {t(TEXT.ADMIN.DRAW.UNDO)}
        </Button>
        <Typography variant={TypographyVariant.HELPER} className="text-center">
          {t(TEXT.ADMIN.DRAW.HINT)}
        </Typography>
        <ConfirmDialog
          isOpen={isConfirmingUndo}
          title={t(TEXT.ADMIN.DRAW.UNDO_TITLE)}
          description={t(TEXT.ADMIN.DRAW.UNDO_DESCRIPTION)}
          confirmLabel={t(TEXT.ADMIN.DRAW.UNDO_CONFIRM)}
          isLoading={isUndoing}
          onConfirm={undo}
          onCancel={cancelUndo}
        />
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        onClick={draw}
        disabled={!canDraw || hasPendingParticipants}
        isLoading={isDrawing}
        icon={<Shuffle className="h-5 w-5" aria-hidden />}
      >
        {t(TEXT.ADMIN.DRAW.BUTTON)}
      </Button>
      {errorMessage !== null && (
        <div ref={errorRef} role="alert" className="text-center">
          <Typography variant={TypographyVariant.ERROR} as="p">
            {errorMessage}
          </Typography>
        </div>
      )}
      <Typography variant={TypographyVariant.HELPER} className="text-center">
        {canDraw ? t(TEXT.ADMIN.DRAW.HINT) : t(TEXT.ADMIN.DRAW.MIN_HINT)}
      </Typography>
      <ConfirmDialog
        isOpen={isConfirmingDraw}
        title={pendingTitle}
        description={pendingDescription}
        detail={pendingWarning}
        confirmLabel={t(TEXT.ADMIN.DRAW.PENDING_CONFIRM)}
        cancelLabel={t(TEXT.ADMIN.DRAW.PENDING_WAIT)}
        isLoading={isDrawing}
        onConfirm={confirmDraw}
        onCancel={cancelDraw}
      />
    </div>
  );
};
