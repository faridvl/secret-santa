'use client';

import React from 'react';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { Card } from '@/components/common/card/card';
import { FormField, FormFieldElement } from '@/components/common/input/form-field';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useWishlistEditor } from '@/components/containers/group/wishlist-editor/use-wishlist-editor';
import { WISHLIST_MAX_LENGTH } from '@/shared/constants/group-limits';
import { TEXT } from '@/static/texts/i18n';

interface WishlistEditorProps {
  slug: string;
  initialWishlist: string;
}

/** Mi lista de deseos: la ve solo quien me regala. */
export const WishlistEditor: React.FC<WishlistEditorProps> = ({ slug, initialWishlist }) => {
  const { t } = useTranslation();
  const { form, submit, length, isDirty, isLoading } = useWishlistEditor(slug, initialWishlist);

  return (
    <>
      <Card>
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
              variant={ButtonVariant.SECONDARY}
              isLoading={isLoading}
              disabled={!isDirty}
              icon={<Star className="h-5 w-5" aria-hidden />}
            >
              {t(TEXT.GENERAL.BUTTONS.SAVE)}
            </Button>
          </form>
        </FormProvider>
      </Card>
      <Typography variant={TypographyVariant.HELPER} className="text-center">
        {t(TEXT.GROUP.ME.WISHLIST_HINT)}
      </Typography>
    </>
  );
};
