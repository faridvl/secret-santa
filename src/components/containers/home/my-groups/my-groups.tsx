'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { CandyCane } from 'lucide-react';
import { SectionHeading } from '@/components/common/christmas/section-heading';
import { Button, ButtonVariant } from '@/components/common/button/button';
import { ButtonLink } from '@/components/common/button/button-link';
import { Card } from '@/components/common/card/card';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';
import { useMyGroups } from '@/components/containers/home/my-groups/use-my-groups';
import { routesApp } from '@/shared/navigation/routes';
import { TEXT } from '@/static/texts/i18n';

export const MyGroups: React.FC = () => {
  const { t } = useTranslation();
  const { groups, remove } = useMyGroups();

  if (groups.length === 0) return null;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <SectionHeading icon={<CandyCane className="h-5 w-5 shrink-0" aria-hidden />}>
          {t(TEXT.HOME.MY_GROUPS.TITLE)}
        </SectionHeading>
        <Typography variant={TypographyVariant.HELPER}>{t(TEXT.HOME.MY_GROUPS.HELP)}</Typography>
      </div>
      <ul className="flex flex-col gap-3">
        {groups.map((group) => (
          <li
            key={group.slug}
            className="flex flex-col gap-2 border-t border-ink-100 pt-3 first:border-t-0 first:pt-0"
          >
            <Typography variant={TypographyVariant.BODY_SEMIBOLD} className="break-words">
              {group.name}
            </Typography>
            <div className="flex flex-wrap gap-2">
              {group.token ? (
                <ButtonLink href={routesApp.admin(group.token)} variant={ButtonVariant.SECONDARY}>
                  {t(TEXT.HOME.MY_GROUPS.MANAGE)}
                </ButtonLink>
              ) : (
                <ButtonLink href={routesApp.group(group.slug)} variant={ButtonVariant.SECONDARY}>
                  {t(TEXT.HOME.MY_GROUPS.VIEW)}
                </ButtonLink>
              )}
              <Button variant={ButtonVariant.GHOST} onClick={() => remove(group.slug)}>
                {t(TEXT.HOME.MY_GROUPS.REMOVE)}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};
