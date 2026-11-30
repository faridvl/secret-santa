import type { Metadata } from 'next';
import { CreateGroup } from '@/components/containers/home/create-group/create-group';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

export function generateMetadata(): Metadata {
  const t = getT();
  return { title: t(TEXT.HOME.TITLE), description: t(TEXT.HOME.META_DESCRIPTION) };
}

export default function HomePage() {
  return <CreateGroup />;
}
