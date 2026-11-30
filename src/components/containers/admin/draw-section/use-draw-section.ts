'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api/api-service-client';
import {
  useDrawMutation,
  useUndoDrawMutation,
} from '@/shared/api/mutations/groups/admin-group-mutations';
import { DRAW_MIN_PARTICIPANTS, DRAW_PENDING_NAMES_MAX } from '@/shared/constants/group-limits';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import { ErrorCode } from '@/shared/errors/app-error';
import { joinNames } from '@/shared/utils/join-names';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

/** Errores del sorteo que se muestran junto al botón: un toast taparía el título. */
const INLINE_ERROR_CODES: readonly ErrorCode[] = [
  ErrorCode.DRAW_IMPOSSIBLE,
  ErrorCode.DRAW_CONFLICT,
  ErrorCode.DRAW_MIN_PARTICIPANTS,
];

/** El error vale mientras no cambien los participantes ni las exclusiones con los que falló. */
interface DrawError {
  message: string;
  participants: AdminGroup['participants'];
  exclusions: AdminGroup['exclusions'];
}

export function useDrawSection(token: string, group: AdminGroup) {
  const { t } = useTranslation();
  const [isConfirmingUndo, setIsConfirmingUndo] = useState(false);
  const [isConfirmingDraw, setIsConfirmingDraw] = useState(false);
  const [drawError, setDrawError] = useState<DrawError | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const drawMutation = useDrawMutation(token, group.slug);
  const undoMutation = useUndoDrawMutation(token, group.slug);

  const pendingNames = useMemo(
    () => group.participants.filter((participant) => !participant.claimed),
    [group.participants],
  );

  const errorMessage =
    drawError !== null &&
    drawError.participants === group.participants &&
    drawError.exclusions === group.exclusions
      ? drawError.message
      : null;

  useEffect(() => {
    if (errorMessage !== null) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [errorMessage]);

  const runDraw = async () => {
    setIsConfirmingDraw(false);
    setDrawError(null);
    try {
      await drawMutation.mutateAsync(undefined);
    } catch (error) {
      const message = getErrorMessage(error, t);
      if (error instanceof ApiError && INLINE_ERROR_CODES.includes(error.code)) {
        setDrawError({
          message,
          participants: group.participants,
          exclusions: group.exclusions,
        });
      } else {
        toast.error(message);
      }
    }
  };

  const draw = () => {
    if (pendingNames.length > 0) {
      setIsConfirmingDraw(true);
      return;
    }
    void runDraw();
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

  const pendingCount = pendingNames.length;

  return {
    isDrawn: group.drawnAt !== null,
    canDraw: group.participants.length >= DRAW_MIN_PARTICIPANTS,
    draw,
    isDrawing: drawMutation.isPending,
    errorMessage,
    errorRef,
    isConfirmingDraw,
    pendingTitle: t(TEXT.ADMIN.DRAW.PENDING_TITLE),
    pendingDescription: t(TEXT.ADMIN.DRAW.PENDING_NAMES, {
      count: pendingCount,
      names: joinNames(
        pendingNames.map((participant) => participant.name),
        DRAW_PENDING_NAMES_MAX,
        (remaining) => t(TEXT.ADMIN.DRAW.PENDING_MORE, { count: remaining }),
      ),
    }),
    pendingWarning: t(TEXT.ADMIN.DRAW.PENDING_WARNING, { count: pendingCount }),
    confirmDraw: () => void runDraw(),
    cancelDraw: () => setIsConfirmingDraw(false),
    undo,
    isUndoing: undoMutation.isPending,
    isConfirmingUndo,
    askUndo: () => setIsConfirmingUndo(true),
    cancelUndo: () => setIsConfirmingUndo(false),
  };
}
