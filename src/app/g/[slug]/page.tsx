import type { Metadata } from 'next';
import { GroupView } from '@/components/containers/group/group-view/group-view';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

export function generateMetadata(): Metadata {
  return { title: getT()(TEXT.GENERAL.APP_NAME), robots: { index: false, follow: false } };
}

export default async function GroupPage({ params }: PageProps<'/g/[slug]'>) {
  const { slug } = await params;
  return <GroupView slug={slug} />;
}
