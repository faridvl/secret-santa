'use client';

import React from 'react';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Clock } from 'lucide-react';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Card } from '@/components/common/card/card';
import { SectionHeading } from '@/components/common/christmas/section-heading';
import { FormField } from '@/components/common/input/form-field';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useWishlistDeadline } from '@/components/containers/admin/wishlist-deadline/use-wishlist-deadline';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

interface WishlistDeadlineProps {
  token: string;
  group: AdminGroup;
}

/** Visible también con el sorteo hecho: es la única parte del grupo que sigue abierta. */
export const WishlistDeadline: React.FC<WishlistDeadlineProps> = ({ token, group }) => {
  const { t } = useTranslation();
  const { form, submit, remove, status, hasDeadline, isLoading } = useWishlistDeadline(
    token,
    group,
  );

  return (
    <Card className="flex flex-col gap-3">
      <SectionHeading icon={<Clock className="h-5 w-5 shrink-0" aria-hidden />}>
        {t(TEXT.ADMIN.DEADLINE.TITLE)}
      </SectionHeading>
      <Typography variant={TypographyVariant.HELPER}>
        {t(TEXT.ADMIN.DEADLINE.DESCRIPTION)}
      </Typography>
      <Typography variant={TypographyVariant.BODY}>{status}</Typography>
      <FormProvider {...form}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <FormField
            name="deadline"
            type="datetime-local"
            label={t(TEXT.ADMIN.DEADLINE.LABEL)}
            hint={t(TEXT.ADMIN.DEADLINE.TIME_ZONE)}
          />
          <Button type="submit" isLoading={isLoading}>
            {t(TEXT.GENERAL.BUTTONS.SAVE)}
          </Button>
          {hasDeadline && (
            <Button variant={ButtonVariant.GHOST} onClick={remove} disabled={isLoading}>
              {t(TEXT.ADMIN.DEADLINE.REMOVE)}
            </Button>
          )}
        </form>
      </FormProvider>
    </Card>
  );
};
