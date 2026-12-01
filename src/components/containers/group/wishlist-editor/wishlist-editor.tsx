'use client';

import React from 'react';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Check, Pencil, Star } from 'lucide-react';
import { Badge, BadgeTone } from '@/components/common/badge/badge';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Card } from '@/components/common/card/card';
import { SectionHeading } from '@/components/common/christmas/section-heading';
import { FormField, FormFieldElement } from '@/components/common/input/form-field';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useWishlistEditor } from '@/components/containers/group/wishlist-editor/use-wishlist-editor';
import { WISHLIST_MAX_LENGTH } from '@/shared/constants/group-limits';
import { TEXT } from '@/static/texts/i18n';

interface WishlistEditorProps {
  slug: string;
  initialWishlist: string;
  /** Instante ISO; null = sin límite. */
  wishlistDeadline: string | null;
}

/** Mi lista de deseos: la ve solo quien me regala. */
export const WishlistEditor: React.FC<WishlistEditorProps> = ({
  slug,
  initialWishlist,
  wishlistDeadline,
}) => {
  const { t } = useTranslation();
  const {
    form,
    submit,
    savedWishlist,
    isEditing,
    isClosed,
    deadlineLabel,
    canCancel,
    startEditing,
    cancelEditing,
    length,
    isDirty,
    isLoading,
  } = useWishlistEditor(slug, initialWishlist, wishlistDeadline);

  return (
    <>
      <Card>
        {isEditing ? (
          <FormProvider {...form}>
            <form onSubmit={submit} noValidate className="flex flex-col gap-3">
              <FormField
                name="wishlist"
                as={FormFieldElement.TEXTAREA}
                label={t(TEXT.GROUP.ME.WISHLIST_TITLE)}
                placeholder={t(TEXT.GROUP.ME.WISHLIST_PLACEHOLDER)}
                maxLength={WISHLIST_MAX_LENGTH}
                enterKeyHint="done"
              />
              <Typography variant={TypographyVariant.HELPER} className="text-right">
                {t(TEXT.GROUP.ME.WISHLIST_COUNTER, { current: length, max: WISHLIST_MAX_LENGTH })}
              </Typography>
              <Button
                type="submit"
                variant={ButtonVariant.PRIMARY}
                isLoading={isLoading}
                disabled={!isDirty}
                icon={<Star className="h-5 w-5" aria-hidden />}
              >
                {t(TEXT.GENERAL.BUTTONS.SAVE)}
              </Button>
              {canCancel && (
                <Button variant={ButtonVariant.GHOST} onClick={cancelEditing} disabled={isLoading}>
                  {t(TEXT.GENERAL.BUTTONS.CANCEL)}
                </Button>
              )}
            </form>
          </FormProvider>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <SectionHeading icon={<Star className="h-5 w-5 shrink-0" aria-hidden />}>
                {t(TEXT.GROUP.ME.WISHLIST_TITLE)}
              </SectionHeading>
              {savedWishlist !== '' && (
                <Badge tone={BadgeTone.DONE}>
                  <Check className="mr-1 h-3.5 w-3.5" aria-hidden />
                  {t(TEXT.GROUP.ME.WISHLIST_SAVED)}
                </Badge>
              )}
            </div>
            <Typography variant={TypographyVariant.BODY} className="whitespace-pre-wrap break-words">
              {savedWishlist === '' ? t(TEXT.GROUP.ME.WISHLIST_CLOSED_EMPTY) : savedWishlist}
            </Typography>
            {!isClosed && (
              <Button
                variant={ButtonVariant.SECONDARY}
                onClick={startEditing}
                icon={<Pencil className="h-4 w-4" aria-hidden />}
              >
                {t(TEXT.GROUP.ME.WISHLIST_EDIT)}
              </Button>
            )}
          </div>
        )}
      </Card>
      {isClosed && (
        <Typography variant={TypographyVariant.HELPER} className="text-center">
          {t(TEXT.GROUP.ME.WISHLIST_CLOSED)}
        </Typography>
      )}
      {!isClosed && deadlineLabel !== null && (
        <Typography variant={TypographyVariant.HELPER} className="text-center">
          {t(TEXT.GROUP.ME.WISHLIST_DEADLINE, { date: deadlineLabel })}
        </Typography>
      )}
      <Typography variant={TypographyVariant.HELPER} className="text-center">
        {t(TEXT.GROUP.ME.WISHLIST_HINT)}
      </Typography>
    </>
  );
};
