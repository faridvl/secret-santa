'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Gift } from 'lucide-react';
import { PageShell } from '@/components/common/page-shell/page-shell';
import { PageState, PageStateKind } from '@/components/common/page-state/page-state';
import { ClaimName } from '@/components/containers/group/claim-name/claim-name';
import { GroupSummary } from '@/components/containers/group/group-summary/group-summary';
import { MyResult } from '@/components/containers/group/my-result/my-result';
import { useGroupView } from '@/components/containers/group/group-view/use-group-view';
import { TEXT } from '@/static/texts/i18n';

interface GroupViewProps {
  slug: string;
}

export const GroupView: React.FC<GroupViewProps> = ({ slug }) => {
  const { t } = useTranslation();
  const { group, isLoading, isNotFound, isError, refetch } = useGroupView(slug);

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
    <PageShell heading={t(TEXT.GENERAL.APP_NAME)} icon={<Gift className="h-5 w-5" aria-hidden />}>
      {renderContent()}
    </PageShell>
  );
};
