import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

interface ChristmasTreeProps {
  className?: string;
}

/** Árbol con estrella y adornos. */
export const ChristmasTree: React.FC<ChristmasTreeProps> = ({ className }) => (
  <svg
    viewBox="0 0 64 80"
    aria-hidden
    focusable="false"
    className={tailwind('h-16 w-14 shrink-0', className)}
  >
    <rect x="28" y="66" width="8" height="10" rx="1.5" className="fill-ink-600" />
    <path d="M32 18 L50 40 H14 Z" className="fill-pine" />
    <path d="M32 30 L55 56 H9 Z" className="fill-pine-600" />
    <path d="M32 42 L60 70 H4 Z" className="fill-pine-700" />
    <path
      d="M32 4 L35 11 L42 11.5 L36.5 16 L38.5 23 L32 19 L25.5 23 L27.5 16 L22 11.5 L29 11 Z"
      className="fill-gold"
    />
    <circle cx="30" cy="36" r="2.6" className="fill-brand" />
    <circle cx="38" cy="50" r="3" className="fill-gold" />
    <circle cx="24" cy="54" r="3" className="fill-brand" />
    <circle cx="44" cy="64" r="2.8" className="fill-brand-300" />
    <circle cx="20" cy="66" r="2.8" className="fill-gold" />
    <circle cx="33" cy="62" r="2.4" className="fill-brand" />
  </svg>
);
