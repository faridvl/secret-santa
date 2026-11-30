import type { Metadata } from 'next';
import { GroupView } from '@/components/containers/group/group-view/group-view';
import { getT } from '@/shared/i18n/server';
import { buildOpenGraph } from '@/shared/og/build-open-graph';
import { loadShareGroup } from '@/shared/og/load-share-group';
import { TEXT } from '@/static/texts/i18n';

export async function generateMetadata({ params }: PageProps<'/g/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const t = getT();
  const group = await loadShareGroup(slug);
  const appName = t(TEXT.GENERAL.APP_NAME);
  const title = group ? t(TEXT.OG.GROUP_TITLE, { name: group.name }) : appName;
  const description = t(TEXT.OG.GROUP_DESCRIPTION);
  return {
    title,
    description,
    openGraph: buildOpenGraph(title, description),
    robots: { index: false, follow: false },
  };
}

export default async function GroupPage({ params }: PageProps<'/g/[slug]'>) {
  const { slug } = await params;
  return <GroupView slug={slug} />;
}
