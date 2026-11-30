import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { AppProviders } from '@/components/providers/app-providers';
import { DEFAULT_LANGUAGE } from '@/shared/i18n/i18n-config';
import { buildOpenGraph } from '@/shared/og/build-open-graph';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';
import './globals.css';

const appFont = Inter({
  variable: '--font-app',
  subsets: ['latin'],
});

export function generateMetadata(): Metadata {
  const t = getT();
  const title = t(TEXT.GENERAL.APP_NAME);
  const description = t(TEXT.HOME.META_DESCRIPTION);
  return {
    title,
    description,
    openGraph: buildOpenGraph(title, description),
    twitter: { card: 'summary_large_image' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={DEFAULT_LANGUAGE} className={appFont.variable}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
