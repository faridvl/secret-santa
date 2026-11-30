import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

interface OrnamentProps {
  /** Color de la esfera como clase `fill-*` de un token. */
  fillClassName: string;
  className?: string;
}

/** Esfera colgando de un hilo. */
export const Ornament: React.FC<OrnamentProps> = ({ fillClassName, className }) => (
  <svg
    viewBox="0 0 24 56"
    aria-hidden
    focusable="false"
    className={tailwind('h-14 w-6 shrink-0', className)}
  >
    <line x1="12" y1="0" x2="12" y2="20" strokeWidth="1.5" className="stroke-ink-300" />
    <rect x="9" y="17" width="6" height="5" rx="1" className="fill-gold-600" />
    <circle cx="12" cy="36" r="13" className={fillClassName} />
    <path
      d="M5 33 Q6 26 12 24"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      className="stroke-white"
      opacity="0.6"
    />
  </svg>
);
