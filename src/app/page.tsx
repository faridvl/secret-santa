import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

export default function HomePage() {
  const t = getT();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-3xl font-bold text-brand">{t(TEXT.HOME.TITLE)}</h1>
      <p className="text-base text-ink-600">{t(TEXT.HOME.SUBTITLE)}</p>
    </main>
  );
}
