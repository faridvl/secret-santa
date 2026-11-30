import type { Metadata, Viewport } from 'next';
import { Mountains_of_Christmas, Quicksand } from 'next/font/google';
import { Snowfall } from '@/components/common/christmas/snowfall';
import { AppProviders } from '@/components/providers/app-providers';
import { DEFAULT_LANGUAGE } from '@/shared/i18n/i18n-config';
import { buildOpenGraph } from '@/shared/og/build-open-graph';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';
import './globals.css';

const appFont = Quicksand({
  variable: '--font-app',
  subsets: ['latin'],
});

const displayFont = Mountains_of_Christmas({
  variable: '--font-display-app',
  subsets: ['latin'],
  weight: '700',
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
    <html lang={DEFAULT_LANGUAGE} className={`${appFont.variable} ${displayFont.variable}`}>
      <body>
        <Snowfall />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
