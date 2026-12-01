'use client';

import React from 'react';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Gift, TreePine } from 'lucide-react';
import { Button } from '@/components/common/button/button';
import { ButtonLink } from '@/components/common/button/button-link';
import { ButtonVariant } from '@/components/common/button/button';
import { ChristmasTree } from '@/components/common/christmas/christmas-tree';
import { CopyField } from '@/components/common/copy-field/copy-field';
import { FormField } from '@/components/common/input/form-field';
import { PageShell } from '@/components/common/page-shell/page-shell';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { ShareGroupLink } from '@/components/containers/groups/share-group-link/share-group-link';
import { MyGroups } from '@/components/containers/home/my-groups/my-groups';
import { useCreateGroup } from '@/components/containers/home/create-group/use-create-group';
import { GROUP_NAME_MAX_LENGTH } from '@/shared/constants/group-limits';
import { TEXT } from '@/static/texts/i18n';

export const CreateGroup: React.FC = () => {
  const { t } = useTranslation();
  const { form, submit, createdRef, createAnother, isLoading, createdGroup, adminPath, adminLink } =
    useCreateGroup();

  return (
    <PageShell heading={t(TEXT.GENERAL.APP_NAME)} icon={<Gift className="h-5 w-5" aria-hidden />}>
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Typography variant={TypographyVariant.HEADER} as="h1">
            {t(TEXT.HOME.TITLE)}
          </Typography>
          <Typography variant={TypographyVariant.BODY} className="text-ink-600">
            {t(TEXT.HOME.SUBTITLE)}
          </Typography>
        </div>
        <ChristmasTree />
      </div>

      {!createdGroup && <MyGroups />}

      {!createdGroup && (
        <FormProvider {...form}>
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <FormField
              name="name"
              label={t(TEXT.HOME.FORM.NAME_LABEL)}
              placeholder={t(TEXT.HOME.FORM.NAME_PLACEHOLDER)}
              maxLength={GROUP_NAME_MAX_LENGTH}
              autoComplete="off"
            />
            <FormField
              name="budget"
              label={t(TEXT.HOME.FORM.BUDGET_LABEL)}
              hint={t(TEXT.HOME.FORM.BUDGET_HINT)}
              inputMode="numeric"
              prefix={t(TEXT.HOME.FORM.BUDGET_PREFIX)}
              optional
            />
            <FormField
              name="exchangeDate"
              type="date"
              label={t(TEXT.HOME.FORM.DATE_LABEL)}
              optional
            />
            <Button
              type="submit"
              isLoading={isLoading}
              icon={<TreePine className="h-5 w-5" aria-hidden />}
            >
              {t(TEXT.HOME.FORM.SUBMIT)}
            </Button>
          </form>
        </FormProvider>
      )}

      {createdGroup && adminPath && adminLink && (
        <section
          ref={createdRef}
          tabIndex={-1}
          aria-live="polite"
          className="flex outline-none flex-col gap-4 rounded-card border border-pine-200 bg-pine-50 p-4"
        >
          <Typography variant={TypographyVariant.SUBTITLE} className="text-pine-700">
            {t(TEXT.HOME.CREATED.TITLE)}
          </Typography>
          <ShareGroupLink slug={createdGroup.slug} groupName={createdGroup.name} />
          <div className="flex flex-col gap-3">
            <CopyField id="admin-link" label={t(TEXT.HOME.CREATED.ADMIN_LABEL)} value={adminLink} />
            <Typography variant={TypographyVariant.HELPER}>
              {t(TEXT.HOME.CREATED.ADMIN_WARNING)}
            </Typography>
            <ButtonLink href={adminPath} variant={ButtonVariant.SECONDARY}>
              {t(TEXT.HOME.CREATED.ADMIN_BUTTON)}
            </ButtonLink>
          </div>
          <Button variant={ButtonVariant.SECONDARY} onClick={createAnother}>
            {t(TEXT.HOME.CREATED.ANOTHER)}
          </Button>
        </section>
      )}

      {createdGroup && <MyGroups />}
    </PageShell>
  );
};
