'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { KeyRound, Plus, TreePine, X } from 'lucide-react';
import { ChristmasTree } from '@/components/common/christmas/christmas-tree';
import { EmptyHint } from '@/components/common/christmas/empty-hint';
import { SectionHeading } from '@/components/common/christmas/section-heading';
import { Badge, BadgeTone } from '@/components/common/badge/badge';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Card } from '@/components/common/card/card';
import { ConfirmDialog } from '@/components/common/confirm-dialog/confirm-dialog';
import { inputBaseClasses } from '@/components/common/input/form-field';
import { Modal } from '@/components/common/modal/modal';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import type { PendingParticipant } from '@/components/containers/admin/participants-section/use-participant-queue';
import {
  RecoveryAction,
  useParticipantsSection,
} from '@/components/containers/admin/participants-section/use-participants-section';
import { PARTICIPANT_NAME_MAX_LENGTH } from '@/shared/constants/group-limits';
import { TEXT } from '@/static/texts/i18n';
import { tailwind } from '@/utils/tailwind-utils';
import type { AdminGroup } from '@/types/groups/group.types';

const BULK_TEXTAREA_ROWS = 6;

const ICON_BUTTON_CLASSES =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-500 hover:bg-cream-200';

interface ParticipantsSectionProps {
  token: string;
  group: AdminGroup;
  pendingParticipants: PendingParticipant[];
  enqueueParticipant: (name: string) => void;
}

export const ParticipantsSection: React.FC<ParticipantsSectionProps> = ({
  token,
  group,
  pendingParticipants,
  enqueueParticipant,
}) => {
  const { t } = useTranslation();
  const {
    form,
    participants,
    addParticipant,
    isNameEmpty,
    isBulkOpen,
    bulkText,
    bulkCount,
    isBulkSaving,
    openBulk,
    closeBulk,
    changeBulkText,
    submitBulk,
    isLocked,
    participantToRelease,
    participantToRemove,
    askRelease,
    askRemove,
    cancelRelease,
    cancelRemove,
    confirmRelease,
    confirmRemove,
    isReleasing,
    isRemoving,
    participantToRecover,
    recoveryAction,
    askRecover,
    closeRecovery,
    copyRecoveryLink,
    enterAsParticipant,
  } = useParticipantsSection(token, group, enqueueParticipant);
  const nameError = form.formState.errors.name?.message;

  return (
    <Card className="flex flex-col gap-3">
      <SectionHeading icon={<TreePine className="h-5 w-5 shrink-0" aria-hidden />}>
        {t(TEXT.ADMIN.PARTICIPANTS.TITLE)}
      </SectionHeading>

      {participants.length === 0 && pendingParticipants.length === 0 ? (
        <EmptyHint illustration={<ChristmasTree className="h-14 w-12" />}>
          <Typography variant={TypographyVariant.HELPER}>
            {t(TEXT.ADMIN.PARTICIPANTS.EMPTY)}
          </Typography>
        </EmptyHint>
      ) : (
        <ul className="flex flex-col divide-y divide-ink-100">
          {participants.map((participant) => (
            <li key={participant.id} className="flex items-center gap-2 py-1">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                <Typography
                  variant={TypographyVariant.BODY}
                  as="span"
                  className="max-w-full min-w-0 truncate"
                >
                  {participant.name}
                </Typography>
                <Badge tone={participant.claimed ? BadgeTone.DONE : BadgeTone.PENDING}>
                  {participant.claimed
                    ? t(TEXT.ADMIN.PARTICIPANTS.CLAIMED)
                    : t(TEXT.ADMIN.PARTICIPANTS.PENDING)}
                </Badge>
                {participant.claimed && !participant.hasWishlist && (
                  <Badge tone={BadgeTone.PENDING}>{t(TEXT.ADMIN.PARTICIPANTS.NO_WISHLIST)}</Badge>
                )}
              </div>
              {(participant.claimed || !isLocked) && (
                <div className="flex shrink-0 items-center gap-1">
                  {participant.claimed && !isLocked && (
                    <Button
                      variant={ButtonVariant.GHOST}
                      onClick={() => askRelease(participant)}
                      aria-label={t(TEXT.ADMIN.PARTICIPANTS.RELEASE_ARIA, {
                        name: participant.name,
                      })}
                      className="px-3"
                    >
                      {t(TEXT.ADMIN.PARTICIPANTS.RELEASE)}
                    </Button>
                  )}
                  {participant.claimed && (
                    <button
                      type="button"
                      onClick={() => askRecover(participant)}
                      aria-label={t(TEXT.ADMIN.PARTICIPANTS.RECOVER_ARIA, {
                        name: participant.name,
                      })}
                      className={ICON_BUTTON_CLASSES}
                    >
                      <KeyRound className="h-5 w-5" aria-hidden />
                    </button>
                  )}
                  {!isLocked && (
                    <button
                      type="button"
                      onClick={() => askRemove(participant)}
                      aria-label={t(TEXT.ADMIN.PARTICIPANTS.REMOVE_ARIA, {
                        name: participant.name,
                      })}
                      className={ICON_BUTTON_CLASSES}
                    >
                      <X className="h-5 w-5" aria-hidden />
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
          {pendingParticipants.map((pending) => (
            <li key={`pending-${pending.id}`} className="flex items-center gap-2 py-1" aria-busy>
              <Typography
                variant={TypographyVariant.BODY}
                as="span"
                className="min-w-0 flex-1 truncate text-ink-500"
              >
                {pending.name}
              </Typography>
              <Badge tone={BadgeTone.PENDING}>{t(TEXT.ADMIN.PARTICIPANTS.SAVING)}</Badge>
            </li>
          ))}
        </ul>
      )}

      {isLocked ? (
        <Typography variant={TypographyVariant.HELPER}>
          {t(TEXT.ADMIN.PARTICIPANTS.LOCKED)}
        </Typography>
      ) : (
        <form onSubmit={addParticipant} noValidate className="flex flex-col gap-1.5">
          <div className="flex gap-2">
            <input
              {...form.register('name')}
              aria-label={t(TEXT.ADMIN.PARTICIPANTS.ADD_PLACEHOLDER)}
              aria-invalid={Boolean(nameError)}
              placeholder={t(TEXT.ADMIN.PARTICIPANTS.ADD_PLACEHOLDER)}
              maxLength={PARTICIPANT_NAME_MAX_LENGTH}
              autoComplete="off"
              className={tailwind(inputBaseClasses, 'min-w-0 flex-1')}
            />
            <Button
              type="submit"
              disabled={isNameEmpty}
              aria-label={t(TEXT.ADMIN.PARTICIPANTS.ADD_ARIA)}
              icon={<Plus className="h-5 w-5" aria-hidden />}
              className="w-11 shrink-0 px-0"
            />
          </div>
          {nameError && <Typography variant={TypographyVariant.ERROR}>{nameError}</Typography>}
        </form>
      )}

      {!isLocked && !isBulkOpen && (
        <Button variant={ButtonVariant.GHOST} onClick={openBulk} className="self-start px-3">
          {t(TEXT.ADMIN.PARTICIPANTS.BULK_OPEN)}
        </Button>
      )}

      {!isLocked && isBulkOpen && (
        <div className="flex flex-col gap-2">
          <textarea
            value={bulkText}
            onChange={(event) => changeBulkText(event.target.value)}
            aria-label={t(TEXT.ADMIN.PARTICIPANTS.BULK_LABEL)}
            placeholder={t(TEXT.ADMIN.PARTICIPANTS.BULK_PLACEHOLDER)}
            rows={BULK_TEXTAREA_ROWS}
            autoComplete="off"
            className={tailwind(inputBaseClasses, 'resize-none')}
          />
          <div className="flex gap-2">
            <Button
              onClick={submitBulk}
              disabled={bulkCount === 0}
              isLoading={isBulkSaving}
              className="flex-1"
            >
              {t(TEXT.ADMIN.PARTICIPANTS.BULK_SUBMIT, { count: bulkCount })}
            </Button>
            <Button variant={ButtonVariant.GHOST} onClick={closeBulk} disabled={isBulkSaving}>
              {t(TEXT.ADMIN.PARTICIPANTS.BULK_CANCEL)}
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={participantToRelease !== null}
        title={t(TEXT.ADMIN.PARTICIPANTS.RELEASE_TITLE, { name: participantToRelease?.name })}
        description={t(TEXT.ADMIN.PARTICIPANTS.RELEASE_DESCRIPTION, {
          name: participantToRelease?.name,
        })}
        confirmLabel={t(TEXT.ADMIN.PARTICIPANTS.RELEASE_CONFIRM)}
        isLoading={isReleasing}
        onConfirm={confirmRelease}
        onCancel={cancelRelease}
      />
      <ConfirmDialog
        isOpen={participantToRemove !== null}
        title={t(TEXT.ADMIN.PARTICIPANTS.REMOVE_TITLE, { name: participantToRemove?.name })}
        description={t(TEXT.ADMIN.PARTICIPANTS.REMOVE_DESCRIPTION)}
        confirmLabel={t(TEXT.ADMIN.PARTICIPANTS.REMOVE_CONFIRM)}
        isLoading={isRemoving}
        onConfirm={confirmRemove}
        onCancel={cancelRemove}
      />
      <Modal
        isOpen={participantToRecover !== null}
        title={t(TEXT.ADMIN.PARTICIPANTS.RECOVER_TITLE, { name: participantToRecover?.name })}
        onClose={closeRecovery}
        footer={
          <>
            <Button
              variant={ButtonVariant.GHOST}
              onClick={closeRecovery}
              disabled={recoveryAction !== null}
            >
              {t(TEXT.GENERAL.BUTTONS.CANCEL)}
            </Button>
            <Button
              variant={ButtonVariant.SECONDARY}
              onClick={enterAsParticipant}
              isLoading={recoveryAction === RecoveryAction.ENTER}
              disabled={recoveryAction !== null}
            >
              {t(TEXT.ADMIN.PARTICIPANTS.RECOVER_ENTER, { name: participantToRecover?.name })}
            </Button>
            <Button
              onClick={copyRecoveryLink}
              isLoading={recoveryAction === RecoveryAction.COPY}
              disabled={recoveryAction !== null}
            >
              {t(TEXT.ADMIN.PARTICIPANTS.RECOVER_COPY, { name: participantToRecover?.name })}
            </Button>
          </>
        }
      >
        <Typography variant={TypographyVariant.BODY}>
          {t(TEXT.ADMIN.PARTICIPANTS.RECOVER_DESCRIPTION, { name: participantToRecover?.name })}
        </Typography>
      </Modal>
    </Card>
  );
};
