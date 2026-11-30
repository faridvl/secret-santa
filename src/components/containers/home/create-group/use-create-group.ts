'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useCreateGroupMutation } from '@/shared/api/mutations/groups/group-mutations';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import {
  buildGroupFormSchema,
  toGroupPayload,
  type GroupFormValues,
} from '@/shared/forms/group-form-schemas';
import { toAbsoluteLink } from '@/shared/navigation/absolute-link';
import { routesApp } from '@/shared/navigation/routes';
import { saveMyGroup } from '@/shared/storage/my-groups-storage';
import type { CreatedGroup } from '@/types/groups/group.types';

const EMPTY_FORM: GroupFormValues = { name: '', budget: '', exchangeDate: '' };

export function useCreateGroup() {
  const { t } = useTranslation();
  const [createdGroup, setCreatedGroup] = useState<(CreatedGroup & { name: string }) | null>(null);
  const createdRef = useRef<HTMLElement>(null);
  const createGroupMutation = useCreateGroupMutation();

  const form = useForm<GroupFormValues>({
    resolver: zodResolver(buildGroupFormSchema(t)),
    defaultValues: EMPTY_FORM,
  });

  const submit = form.handleSubmit(async (values) => {
    const payload = toGroupPayload(values);
    try {
      const created = await createGroupMutation.mutateAsync(payload);
      saveMyGroup({ token: created.adminToken, slug: created.slug, name: payload.name });
      setCreatedGroup({ ...created, name: payload.name });
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  });

  useEffect(() => {
    if (createdGroup) createdRef.current?.focus();
  }, [createdGroup]);

  const createAnother = () => {
    form.reset(EMPTY_FORM);
    setCreatedGroup(null);
  };

  return {
    form,
    submit,
    createdRef,
    createAnother,
    isLoading: createGroupMutation.isPending,
    createdGroup,
    adminPath: createdGroup ? routesApp.admin(createdGroup.adminToken) : null,
    adminLink: createdGroup ? toAbsoluteLink(routesApp.admin(createdGroup.adminToken)) : null,
  };
}
