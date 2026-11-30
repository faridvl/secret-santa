import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

export enum BadgeTone {
  DONE = 'DONE',
  PENDING = 'PENDING',
}

const TONE_STYLES: Record<BadgeTone, string> = {
  [BadgeTone.DONE]: 'bg-pine-100 text-pine-700',
  [BadgeTone.PENDING]: 'bg-cream-200 text-ink-600',
};

interface BadgeProps {
  tone: BadgeTone;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ tone, children }) => (
  <span
    className={tailwind(
      'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
      TONE_STYLES[tone],
    )}
  >
    {children}
  </span>
);
