'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bell } from 'lucide-react';
import { PageShell } from '@/components/common/page-shell/page-shell';
import { PageState, PageStateKind } from '@/components/common/page-state/page-state';
import { useAdminGroup } from '@/components/containers/admin/admin-group/use-admin-group';
import { DrawSection } from '@/components/containers/admin/draw-section/draw-section';
import { ExclusionsSection } from '@/components/containers/admin/exclusions-section/exclusions-section';
import { GroupHeader } from '@/components/containers/admin/group-header/group-header';
import { WishlistDeadline } from '@/components/containers/admin/wishlist-deadline/wishlist-deadline';
import { ParticipantsSection } from '@/components/containers/admin/participants-section/participants-section';
import { ShareGroupLink } from '@/components/containers/groups/share-group-link/share-group-link';
import { routesApp } from '@/shared/navigation/routes';
import { TEXT } from '@/static/texts/i18n';

interface AdminGroupProps {
  token: string;
}

export const AdminGroup: React.FC<AdminGroupProps> = ({ token }) => {
  const { t } = useTranslation();
  const { group, isLoading, isNotFound, isError, refetch, participantQueue } = useAdminGroup(token);

  const renderContent = () => {
    if (isLoading) return <PageState kind={PageStateKind.LOADING} />;
    if (isNotFound) {
      return (
        <PageState
          kind={PageStateKind.NOT_FOUND}
          title={t(TEXT.ADMIN.NOT_FOUND.TITLE)}
          description={t(TEXT.ADMIN.NOT_FOUND.DESCRIPTION)}
        />
      );
    }
    if (isError || !group) {
      return <PageState kind={PageStateKind.ERROR} onRetry={() => void refetch()} />;
    }

    const isDrawn = group.drawnAt !== null;

    return (
      <>
        <GroupHeader token={token} group={group} />
        <ParticipantsSection
          token={token}
          group={group}
          pendingParticipants={participantQueue.pendingParticipants}
          enqueueParticipant={participantQueue.enqueueParticipant}
        />
        {/* Ya sorteado no se pueden cambiar, y a la vista solo delatan parejas. */}
        {!isDrawn && <ExclusionsSection token={token} group={group} />}
        {isDrawn ? (
          <>
            <WishlistDeadline token={token} group={group} />
            <DrawSection
              token={token}
              group={group}
              hasPendingParticipants={participantQueue.pendingParticipants.length > 0}
            />
            <ShareGroupLink slug={group.slug} groupName={group.name} isCollapsible />
          </>
        ) : (
          <>
            <ShareGroupLink slug={group.slug} groupName={group.name} />
            <WishlistDeadline token={token} group={group} />
            <DrawSection
              token={token}
              group={group}
              hasPendingParticipants={participantQueue.pendingParticipants.length > 0}
            />
          </>
        )}
      </>
    );
  };

  return (
    <PageShell
      heading={t(TEXT.ADMIN.TITLE)}
      icon={<Bell className="h-5 w-5" aria-hidden />}
      backLink={{ href: routesApp.home, label: t(TEXT.GENERAL.NAV.MY_GROUPS) }}
    >
      {renderContent()}
    </PageShell>
  );
};
