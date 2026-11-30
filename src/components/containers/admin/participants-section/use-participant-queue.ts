'use client';

import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAddParticipantMutation } from '@/shared/api/mutations/groups/admin-group-mutations';
import { getErrorMessage } from '@/shared/errors/client-error-message';

export interface PendingParticipant {
  id: number;
  name: string;
}

/**
 * Cola de nombres por agregar: el admin puede seguir escribiendo mientras se guardan, y se envían
 * de uno en uno y en orden para que ninguno se pierda ni se cruce con otro.
 */
export function useParticipantQueue(token: string, slug?: string) {
  const { t } = useTranslation();
  const addMutation = useAddParticipantMutation(token, slug);
  const [pendingParticipants, setPendingParticipants] = useState<PendingParticipant[]>([]);
  const queueRef = useRef<PendingParticipant[]>([]);
  const isRunningRef = useRef(false);
  const nextIdRef = useRef(0);

  const processQueue = async () => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;
    try {
      while (queueRef.current.length > 0) {
        const [current] = queueRef.current;
        try {
          await addMutation.mutateAsync({ name: current.name });
        } catch (error) {
          toast.error(getErrorMessage(error, t));
        }
        queueRef.current = queueRef.current.slice(1);
        setPendingParticipants(queueRef.current);
      }
    } finally {
      isRunningRef.current = false;
    }
  };

  const enqueueParticipant = (name: string) => {
    nextIdRef.current += 1;
    queueRef.current = [...queueRef.current, { id: nextIdRef.current, name }];
    setPendingParticipants(queueRef.current);
    void processQueue();
  };

  return { pendingParticipants, enqueueParticipant };
}
