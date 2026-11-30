'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/components/common/button/button-link';
import { ButtonVariant } from '@/components/common/button/button';
import { CopyField } from '@/components/common/copy-field/copy-field';
import { WhatsappIcon } from '@/components/common/icons/whatsapp-icon';
import { useShareGroupLink } from '@/components/containers/groups/share-group-link/use-share-group-link';
import { TEXT } from '@/static/texts/i18n';

interface ShareGroupLinkProps {
  slug: string;
  groupName: string;
}

/** Link de participantes con copiar y compartir por WhatsApp. */
export const ShareGroupLink: React.FC<ShareGroupLinkProps> = ({ slug, groupName }) => {
  const { t } = useTranslation();
  const { link, whatsappUrl } = useShareGroupLink(slug, groupName);

  return (
    <div className="flex flex-col gap-3">
      <CopyField id={`share-link-${slug}`} label={t(TEXT.SHARE.LINK_LABEL)} value={link} />
      <ButtonLink
        href={whatsappUrl}
        isExternal
        variant={ButtonVariant.WHATSAPP}
        icon={<WhatsappIcon className="h-5 w-5" />}
      >
        {t(TEXT.SHARE.WHATSAPP)}
      </ButtonLink>
    </div>
  );
};
