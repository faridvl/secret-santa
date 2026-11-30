import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

interface SnowmanProps {
  className?: string;
}

/** Muñeco de nieve con sombrero y bufanda. */
export const Snowman: React.FC<SnowmanProps> = ({ className }) => (
  <svg
    viewBox="0 0 64 80"
    aria-hidden
    focusable="false"
    className={tailwind('h-16 w-14 shrink-0', className)}
  >
    <circle cx="32" cy="58" r="17" className="fill-white stroke-ink-200" strokeWidth="1.5" />
    <circle cx="32" cy="32" r="12" className="fill-white stroke-ink-200" strokeWidth="1.5" />
    <rect x="21" y="19" width="22" height="3" rx="1.5" className="fill-ink-700" />
    <rect x="25" y="8" width="14" height="12" rx="2" className="fill-ink-700" />
    <rect x="25" y="16" width="14" height="3" className="fill-brand" />
    <circle cx="28" cy="30" r="1.5" className="fill-ink-700" />
    <circle cx="36" cy="30" r="1.5" className="fill-ink-700" />
    <path d="M32 34 L41 36 L32 38 Z" className="fill-gold-600" />
    <path d="M20 42 Q32 49 44 42 L45 47 Q32 54 19 47 Z" className="fill-brand" />
    <rect x="38" y="46" width="6" height="12" rx="2" className="fill-brand-600" />
    <circle cx="32" cy="58" r="1.8" className="fill-ink-700" />
    <circle cx="32" cy="66" r="1.8" className="fill-ink-700" />
  </svg>
);
