import type { Metadata } from 'next';
import { CreateGroup } from '@/components/containers/home/create-group/create-group';
import { buildOpenGraph } from '@/shared/og/build-open-graph';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

export function generateMetadata(): Metadata {
  const t = getT();
  const title = t(TEXT.HOME.TITLE);
  const description = t(TEXT.HOME.META_DESCRIPTION);
  return {
    title,
    description,
    openGraph: buildOpenGraph(title, description),
  };
}

export default function HomePage() {
  return <CreateGroup />;
}
