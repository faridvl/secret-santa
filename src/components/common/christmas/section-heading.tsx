import React from 'react';
import { Typography, TypographyVariant } from '@/components/common/typography/typography';

interface SectionHeadingProps {
  /** Ícono navideño de lucide (ya con aria-hidden). */
  icon: React.ReactNode;
  children: React.ReactNode;
}

/** Título de sección con un ícono navideño al lado. */
export const SectionHeading: React.FC<SectionHeadingProps> = ({ icon, children }) => (
  <div className="flex items-center gap-2 text-pine">
    {icon}
    <Typography variant={TypographyVariant.SUBTITLE} as="h2" className="min-w-0 break-words">
      {children}
    </Typography>
  </div>
);
