import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

export enum GiftBoxTone {
  /** Sobre un fondo rojo: caja crema. */
  ON_BRAND = 'ON_BRAND',
  /** Sobre crema o blanco: caja roja. */
  ON_LIGHT = 'ON_LIGHT',
}

const BOX_STYLES: Record<GiftBoxTone, { body: string; lid: string }> = {
  [GiftBoxTone.ON_BRAND]: { body: 'fill-cream-50', lid: 'fill-cream-200' },
  [GiftBoxTone.ON_LIGHT]: { body: 'fill-brand', lid: 'fill-brand-600' },
};

interface GiftBoxProps {
  tone?: GiftBoxTone;
  className?: string;
}

/** Regalo con listón dorado y moño. */
export const GiftBox: React.FC<GiftBoxProps> = ({ tone = GiftBoxTone.ON_LIGHT, className }) => {
  const styles = BOX_STYLES[tone];

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      focusable="false"
      className={tailwind('h-16 w-16 shrink-0', className)}
    >
      <rect x="9" y="28" width="46" height="30" rx="3" className={styles.body} />
      <rect x="5" y="20" width="54" height="12" rx="3" className={styles.lid} />
      <rect x="28" y="20" width="8" height="38" className="fill-gold" />
      <path d="M32 20 C22 20 16 10 22 7 C28 4 32 12 32 20 Z" className="fill-gold" />
      <path d="M32 20 C42 20 48 10 42 7 C36 4 32 12 32 20 Z" className="fill-gold-600" />
      <circle cx="32" cy="19" r="3.2" className="fill-gold" />
    </svg>
  );
};
