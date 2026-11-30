import type { Metadata } from 'next';
import { AdminGroup } from '@/components/containers/admin/admin-group/admin-group';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

export function generateMetadata(): Metadata {
  return {
    title: getT()(TEXT.ADMIN.TITLE),
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
  };
}

export default async function AdminPage({ params }: PageProps<'/admin/[token]'>) {
  const { token } = await params;
  return <AdminGroup token={token} />;
}
