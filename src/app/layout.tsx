import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { AppProviders } from '@/components/providers/app-providers';
import { DEFAULT_LANGUAGE } from '@/shared/i18n/i18n-config';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';
import './globals.css';

const appFont = Inter({
  variable: '--font-app',
  subsets: ['latin'],
});

export function generateMetadata(): Metadata {
  return { title: getT()(TEXT.GENERAL.APP_NAME) };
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
