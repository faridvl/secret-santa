'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyHint } from '@/components/common/christmas/empty-hint';
import { Snowman } from '@/components/common/christmas/snowman';
import { ConfirmDialog } from '@/components/common/confirm-dialog/confirm-dialog';
import { inputBaseClasses } from '@/components/common/input/form-field';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useClaimName } from '@/components/containers/group/claim-name/use-claim-name';
import { TEXT } from '@/static/texts/i18n';
import type { FreeParticipant } from '@/types/groups/group.types';

const SELECT_ID = 'claim-name-select';

interface ClaimNameProps {
  slug: string;
  freeParticipants: FreeParticipant[];
}

/** "¿Quién eres?": el select de nombres libres y la confirmación antes de reclamar. */
export const ClaimName: React.FC<ClaimNameProps> = ({ slug, freeParticipants }) => {
  const { t } = useTranslation();
  const {
    sortedParticipants,
    selectedId,
    selectedParticipant,
    isConfirming,
    select,
    cancel,
    confirm,
    isLoading,
  } = useClaimName(slug, freeParticipants);

  return (
    <section className="flex flex-col gap-3">
      {freeParticipants.length === 0 ? (
        <EmptyHint illustration={<Snowman />}>
          <Typography variant={TypographyVariant.HEADER} as="h2">
            {t(TEXT.GROUP.CLAIM.TITLE)}
          </Typography>
          <Typography variant={TypographyVariant.BODY}>{t(TEXT.GROUP.CLAIM.NONE_FREE)}</Typography>
          <Typography variant={TypographyVariant.BODY}>
            {t(TEXT.GROUP.CLAIM.NONE_FREE_HINT)}
          </Typography>
        </EmptyHint>
      ) : (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={SELECT_ID}>
            <Typography variant={TypographyVariant.BODY_SEMIBOLD} inline>
              {t(TEXT.GROUP.CLAIM.SELECT_LABEL)}
            </Typography>
          </label>
          <select
            id={SELECT_ID}
            value={selectedId}
            onChange={(event) => select(event.target.value)}
            className={inputBaseClasses}
          >
            <option value="">{t(TEXT.GROUP.CLAIM.SELECT_PLACEHOLDER)}</option>
            {sortedParticipants.map((participant) => (
              <option key={participant.id} value={participant.id}>
                {participant.name}
              </option>
            ))}
          </select>
          <Typography variant={TypographyVariant.HELPER}>{t(TEXT.GROUP.CLAIM.HINT)}</Typography>
        </div>
      )}

      <ConfirmDialog
        isOpen={isConfirming}
        title={t(TEXT.GROUP.CLAIM.CONFIRM_TITLE, { name: selectedParticipant?.name })}
        description={t(TEXT.GROUP.CLAIM.CONFIRM_DESCRIPTION)}
        detail={t(TEXT.GROUP.CLAIM.CONFIRM_DETAIL)}
        focusConfirm
        confirmLabel={t(TEXT.GROUP.CLAIM.CONFIRM_BUTTON, { name: selectedParticipant?.name })}
        isLoading={isLoading}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </section>
  );
};
