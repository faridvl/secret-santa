'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Gift, TreePine } from 'lucide-react';
import { PageShell } from '@/components/common/page-shell/page-shell';
import { PageState, PageStateKind } from '@/components/common/page-state/page-state';
import { ClaimName } from '@/components/containers/group/claim-name/claim-name';
import { GroupSummary } from '@/components/containers/group/group-summary/group-summary';
import { MyResult } from '@/components/containers/group/my-result/my-result';
import { useGroupView } from '@/components/containers/group/group-view/use-group-view';
import { routesApp } from '@/shared/navigation/routes';
import { TEXT } from '@/static/texts/i18n';

interface GroupViewProps {
  slug: string;
}

export const GroupView: React.FC<GroupViewProps> = ({ slug }) => {
  const { t } = useTranslation();
  const { group, isLoading, isNotFound, isError, refetch } = useGroupView(slug);

  const hasResult = Boolean(group?.me && group.isDrawn && group.receiver);
  const heading =
    hasResult && group?.me
      ? t(TEXT.GROUP.ME.HELLO, { name: group.me.name })
      : t(TEXT.GENERAL.APP_NAME);

  const renderContent = () => {
    if (isLoading) return <PageState kind={PageStateKind.LOADING} />;
    if (isNotFound) {
      return (
        <PageState
          kind={PageStateKind.NOT_FOUND}
          title={t(TEXT.GROUP.NOT_FOUND.TITLE)}
          description={t(TEXT.GROUP.NOT_FOUND.DESCRIPTION)}
        />
      );
    }
    if (isError || !group) return <PageState kind={PageStateKind.ERROR} onRetry={refetch} />;
    if (group.me) return <MyResult slug={slug} group={group} me={group.me} />;
    return (
      <>
        <GroupSummary group={group} />
        <ClaimName slug={slug} freeParticipants={group.freeParticipants} />
      </>
    );
  };

  return (
    <PageShell
      heading={heading}
      backLink={{ href: routesApp.home, label: t(TEXT.GENERAL.NAV.MY_GROUPS) }}
      icon={
        hasResult ? (
          <Gift className="h-5 w-5" aria-hidden />
        ) : (
          <TreePine className="h-5 w-5" aria-hidden />
        )
      }
    >
      {renderContent()}
    </PageShell>
  );
};
