import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

interface HollySprigProps {
  className?: string;
}

const LEAF_PATH = 'M4 22 C4 12 14 6 26 8 C24 14 28 18 24 24 C20 22 18 28 12 26 C10 28 6 26 4 22 Z';

/** Ramita de acebo: dos hojas y tres bayas. */
export const HollySprig: React.FC<HollySprigProps> = ({ className }) => (
  <svg
    viewBox="0 0 64 40"
    aria-hidden
    focusable="false"
    className={tailwind('h-8 w-12 shrink-0', className)}
  >
    <path d={LEAF_PATH} className="fill-pine" transform="translate(2 4)" />
    <path d={LEAF_PATH} className="fill-pine-600" transform="translate(62 4) scale(-1 1)" />
    <circle cx="28" cy="26" r="5" className="fill-brand" />
    <circle cx="36" cy="26" r="5" className="fill-brand-600" />
    <circle cx="32" cy="19" r="5" className="fill-brand" />
    <circle cx="30.5" cy="17.5" r="1.3" className="fill-white" opacity="0.7" />
  </svg>
);
