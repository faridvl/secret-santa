'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useDrawMutation,
  useUndoDrawMutation,
} from '@/shared/api/mutations/groups/admin-group-mutations';
import { DRAW_MIN_PARTICIPANTS } from '@/shared/constants/group-limits';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

export function useDrawSection(token: string, group: AdminGroup) {
  const { t } = useTranslation();
  const [isConfirmingUndo, setIsConfirmingUndo] = useState(false);
  const drawMutation = useDrawMutation(token, group.slug);
  const undoMutation = useUndoDrawMutation(token, group.slug);

  const draw = async () => {
    try {
      await drawMutation.mutateAsync(undefined);
      toast.success(t(TEXT.ADMIN.DRAW.SUCCESS));
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  };

  const undo = async () => {
    try {
      await undoMutation.mutateAsync(undefined);
      toast.success(t(TEXT.ADMIN.DRAW.UNDO_SUCCESS));
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    } finally {
      setIsConfirmingUndo(false);
    }
  };

  return {
    isDrawn: group.drawnAt !== null,
    canDraw: group.participants.length >= DRAW_MIN_PARTICIPANTS,
    draw,
    isDrawing: drawMutation.isPending,
    undo,
    isUndoing: undoMutation.isPending,
    isConfirmingUndo,
    askUndo: () => setIsConfirmingUndo(true),
    cancelUndo: () => setIsConfirmingUndo(false),
  };
}
