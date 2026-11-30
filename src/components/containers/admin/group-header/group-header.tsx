'use client';

import React from 'react';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pencil } from 'lucide-react';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { FormField } from '@/components/common/input/form-field';
import { Modal } from '@/components/common/modal/modal';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useGroupHeader } from '@/components/containers/admin/group-header/use-group-header';
import { GROUP_NAME_MAX_LENGTH } from '@/shared/constants/group-limits';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

const EDIT_FORM_ID = 'edit-group-form';

interface GroupHeaderProps {
  token: string;
  group: AdminGroup;
}

export const GroupHeader: React.FC<GroupHeaderProps> = ({ token, group }) => {
  const { t } = useTranslation();
  const { form, submit, summary, isEditing, startEditing, stopEditing, isLoading } = useGroupHeader(
    token,
    group,
  );

  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <Typography variant={TypographyVariant.HEADER} as="h1" className="break-words">
          {group.name}
        </Typography>
        <Typography variant={TypographyVariant.HELPER}>{summary}</Typography>
      </div>
      <button
        type="button"
        onClick={startEditing}
        aria-label={t(TEXT.ADMIN.HEADER.EDIT)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-500 hover:bg-cream-200"
      >
        <Pencil className="h-5 w-5" aria-hidden />
      </button>

      <Modal
        isOpen={isEditing}
        title={t(TEXT.ADMIN.EDIT.TITLE)}
        onClose={stopEditing}
        footer={
          <>
            <Button variant={ButtonVariant.GHOST} onClick={stopEditing} disabled={isLoading}>
              {t(TEXT.GENERAL.BUTTONS.CANCEL)}
            </Button>
            <Button type="submit" form={EDIT_FORM_ID} isLoading={isLoading}>
              {t(TEXT.GENERAL.BUTTONS.SAVE)}
            </Button>
          </>
        }
      >
        <FormProvider {...form}>
          <form id={EDIT_FORM_ID} onSubmit={submit} noValidate className="flex flex-col gap-4">
            <FormField
              name="name"
              label={t(TEXT.HOME.FORM.NAME_LABEL)}
              maxLength={GROUP_NAME_MAX_LENGTH}
              autoComplete="off"
            />
            <FormField
              name="budget"
              label={t(TEXT.HOME.FORM.BUDGET_LABEL)}
              hint={t(TEXT.HOME.FORM.BUDGET_HINT)}
              inputMode="numeric"
              optional
            />
            <FormField
              name="exchangeDate"
              type="date"
              label={t(TEXT.HOME.FORM.DATE_LABEL)}
              optional
            />
          </form>
        </FormProvider>
      </Modal>
    </header>
  );
};
