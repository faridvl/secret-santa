'use client';

import React from 'react';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ArrowLeftRight, Snowflake, X } from 'lucide-react';
import { EmptyHint } from '@/components/common/christmas/empty-hint';
import { SectionHeading } from '@/components/common/christmas/section-heading';
import { Snowman } from '@/components/common/christmas/snowman';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Card } from '@/components/common/card/card';
import { FormField, FormFieldElement } from '@/components/common/input/form-field';
import { Modal } from '@/components/common/modal/modal';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useExclusionsSection } from '@/components/containers/admin/exclusions-section/use-exclusions-section';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

const EXCLUSION_FORM_ID = 'add-exclusion-form';

interface ExclusionsSectionProps {
  token: string;
  group: AdminGroup;
}

export const ExclusionsSection: React.FC<ExclusionsSectionProps> = ({ token, group }) => {
  const { t } = useTranslation();
  const {
    form,
    participants,
    pairs,
    isAdding,
    openAdd,
    closeAdd,
    submit,
    removePair,
    isSaving,
    isRemoving,
    isLocked,
  } = useExclusionsSection(token, group);

  const options = participants.map((participant) => (
    <option key={participant.id} value={participant.id}>
      {participant.name}
    </option>
  ));

  return (
    <Card className="flex flex-col gap-3">
      <div>
        <SectionHeading icon={<Snowflake className="h-5 w-5 shrink-0" aria-hidden />}>
          {t(TEXT.ADMIN.EXCLUSIONS.TITLE)}
        </SectionHeading>
        <Typography variant={TypographyVariant.HELPER}>
          {t(TEXT.ADMIN.EXCLUSIONS.HELPER)}
        </Typography>
      </div>

      {pairs.length === 0 ? (
        <EmptyHint illustration={<Snowman className="h-14 w-12" />}>
          <Typography variant={TypographyVariant.HELPER}>
            {t(TEXT.ADMIN.EXCLUSIONS.EMPTY)}
          </Typography>
        </EmptyHint>
      ) : (
        <ul className="flex flex-col divide-y divide-ink-100">
          {pairs.map((pair) => (
            <li key={pair.id} className="flex items-center gap-2 py-1">
              <Typography
                variant={TypographyVariant.BODY}
                as="span"
                className="flex min-w-0 flex-1 items-center gap-2"
              >
                <span className="truncate">{pair.first}</span>
                <ArrowLeftRight className="h-4 w-4 shrink-0 text-ink-400" aria-hidden />
                <span className="truncate">{pair.second}</span>
              </Typography>
              {!isLocked && (
                <button
                  type="button"
                  disabled={isRemoving}
                  onClick={() => removePair(pair.id)}
                  aria-label={t(TEXT.ADMIN.EXCLUSIONS.REMOVE_ARIA, {
                    first: pair.first,
                    second: pair.second,
                  })}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-500 hover:bg-cream-200"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!isLocked && (
        <Button variant={ButtonVariant.SECONDARY} onClick={openAdd}>
          {t(TEXT.ADMIN.EXCLUSIONS.ADD)}
        </Button>
      )}

      <Modal
        isOpen={isAdding}
        title={t(TEXT.ADMIN.EXCLUSIONS.ADD_TITLE)}
        onClose={closeAdd}
        footer={
          <>
            <Button variant={ButtonVariant.GHOST} onClick={closeAdd} disabled={isSaving}>
              {t(TEXT.GENERAL.BUTTONS.CANCEL)}
            </Button>
            <Button type="submit" form={EXCLUSION_FORM_ID} isLoading={isSaving}>
              {t(TEXT.ADMIN.EXCLUSIONS.SUBMIT)}
            </Button>
          </>
        }
      >
        <FormProvider {...form}>
          <form id={EXCLUSION_FORM_ID} onSubmit={submit} noValidate className="flex flex-col gap-4">
            <FormField
              name="participantAId"
              as={FormFieldElement.SELECT}
              label={t(TEXT.ADMIN.EXCLUSIONS.FIRST_LABEL)}
            >
              <option value="">{t(TEXT.ADMIN.EXCLUSIONS.SELECT_PLACEHOLDER)}</option>
              {options}
            </FormField>
            <FormField
              name="participantBId"
              as={FormFieldElement.SELECT}
              label={t(TEXT.ADMIN.EXCLUSIONS.SECOND_LABEL)}
            >
              <option value="">{t(TEXT.ADMIN.EXCLUSIONS.SELECT_PLACEHOLDER)}</option>
              {options}
            </FormField>
          </form>
        </FormProvider>
      </Modal>
    </Card>
  );
};
