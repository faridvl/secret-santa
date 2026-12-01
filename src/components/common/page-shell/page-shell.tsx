import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { ButtonVariant, buttonClasses } from '@/components/common/button/button';
import { HollySprig } from '@/components/common/christmas/holly-sprig';
import { LightsGarland } from '@/components/common/christmas/lights-garland';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';

interface PageShellBackLink {
  href: string;
  label: string;
}

interface PageShellProps {
  /** Texto de la franja superior: el nombre de la app o, en el panel, "Administrar grupo". */
  heading: string;
  icon: React.ReactNode;
  /** Enlace discreto arriba para volver a otra pantalla. */
  backLink?: PageShellBackLink;
  children: React.ReactNode;
}

/** Marco de pantalla móvil: franja de marca arriba y una columna angosta centrada. */
export const PageShell: React.FC<PageShellProps> = ({ heading, icon, backLink, children }) => (
  <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pb-10">
    <div className="-mx-4 -mb-2">
      <LightsGarland />
    </div>
    {backLink && (
      <Link
        href={backLink.href}
        className={buttonClasses(ButtonVariant.GHOST, 'self-start -ml-3 px-3 text-ink-600')}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
        {backLink.label}
      </Link>
    )}
    <div className="flex items-center gap-2 text-brand">
      {icon}
      <Typography
        variant={TypographyVariant.SUBTITLE}
        as="p"
        className="min-w-0 break-words font-display text-2xl font-bold text-brand"
      >
        {heading}
      </Typography>
      <HollySprig className="ml-auto" />
    </div>
    {children}
  </main>
);
