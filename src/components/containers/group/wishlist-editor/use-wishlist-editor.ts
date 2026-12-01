'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useUpdateWishlistMutation } from '@/shared/api/mutations/groups/group-mutations';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import {
  buildWishlistFormSchema,
  type WishlistFormValues,
} from '@/shared/forms/group-form-schemas';
import { TEXT } from '@/static/texts/i18n';

export function useWishlistEditor(slug: string, initialWishlist: string) {
  const { t } = useTranslation();
  const updateMutation = useUpdateWishlistMutation(slug);
  const [savedWishlist, setSavedWishlist] = useState(initialWishlist);
  // Una lista vacía abre directo para escribir; una guardada se muestra como texto.
  const [isEditing, setIsEditing] = useState(initialWishlist === '');

  const form = useForm<WishlistFormValues>({
    resolver: zodResolver(buildWishlistFormSchema(t)),
    defaultValues: { wishlist: initialWishlist },
  });

  const wishlist = useWatch({ control: form.control, name: 'wishlist' });

  const submit = form.handleSubmit(async (values) => {
    try {
      await updateMutation.mutateAsync({ wishlist: values.wishlist });
      form.reset({ wishlist: values.wishlist });
      setSavedWishlist(values.wishlist);
      setIsEditing(values.wishlist === '');
      toast.success(t(TEXT.GROUP.ME.WISHLIST_SUCCESS));
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  });

  const startEditing = () => {
    form.reset({ wishlist: savedWishlist });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    form.reset({ wishlist: savedWishlist });
    setIsEditing(false);
  };

  return {
    form,
    submit,
    savedWishlist,
    isEditing,
    canCancel: savedWishlist !== '',
    startEditing,
    cancelEditing,
    length: wishlist.length,
    isDirty: form.formState.isDirty,
    isLoading: updateMutation.isPending,
  };
}
