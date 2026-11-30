'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/components/common/button/button-link';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { CopyField } from '@/components/common/copy-field/copy-field';
import { WhatsappIcon } from '@/components/common/icons/whatsapp-icon';
import { useShareGroupLink } from '@/components/containers/groups/share-group-link/use-share-group-link';
import { TEXT } from '@/static/texts/i18n';

interface ShareGroupLinkProps {
  slug: string;
  groupName: string;
  /** Arranca plegado tras un botón (después del sorteo el link ya no es lo principal). */
  isCollapsible?: boolean;
}

/** Link de participantes con copiar y compartir por WhatsApp. */
export const ShareGroupLink: React.FC<ShareGroupLinkProps> = ({
  slug,
  groupName,
  isCollapsible = false,
}) => {
  const { t } = useTranslation();
  const { link, whatsappUrl, isOpen, toggle } = useShareGroupLink(slug, groupName);
  const contentId = `share-content-${slug}`;
  const isVisible = !isCollapsible || isOpen;

  return (
    <div className="flex flex-col gap-3">
      {isCollapsible && (
        <Button
          variant={ButtonVariant.SECONDARY}
          onClick={toggle}
          aria-expanded={isOpen}
          aria-controls={contentId}
        >
          {isOpen ? t(TEXT.SHARE.HIDE) : t(TEXT.SHARE.SHOW)}
        </Button>
      )}
      {isVisible && (
        <div id={contentId} className="flex flex-col gap-3">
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
      )}
    </div>
  );
};
