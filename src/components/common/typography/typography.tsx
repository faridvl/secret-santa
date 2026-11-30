import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

/** Escala tipográfica única: cada variante trae su salto responsive para que ninguna pantalla improvise tamaños. */
export enum TypographyVariant {
  /** Titular de portada del catálogo. */
  DISPLAY = 'DISPLAY',
  /** Título de sección del catálogo. */
  TITLE = 'TITLE',
  /** Línea corta en mayúsculas sobre un título. */
  EYEBROW = 'EYEBROW',
  HEADER = 'HEADER',
  /** Nombre de una entidad (el grupo) bajo la franja de marca: mediano, sin la fuerza de un título. */
  HEADLINE = 'HEADLINE',
  SUBTITLE = 'SUBTITLE',
  /** Encabezados de tabla y títulos de tarjeta. */
  ACCENT = 'ACCENT',
  BODY = 'BODY',
  BODY_SEMIBOLD = 'BODY_SEMIBOLD',
  BODY_BOLD = 'BODY_BOLD',
  /** Ayudas, etiquetas y metadatos. */
  HELPER = 'HELPER',
  LINK = 'LINK',
  ERROR = 'ERROR',
}

type TypographyTag = keyof React.JSX.IntrinsicElements;

const VARIANT_STYLES: Record<TypographyVariant, string> = {
  [TypographyVariant.DISPLAY]: 'font-display font-bold text-5xl leading-[1.05] xs:text-6xl md:text-7xl text-ink-900',
  [TypographyVariant.TITLE]: 'font-display font-bold text-4xl leading-tight md:text-5xl text-ink-900',
  [TypographyVariant.EYEBROW]:
    'font-semibold text-xs md:text-sm uppercase tracking-[0.25em] text-ink-500',
  [TypographyVariant.HEADER]: 'font-display font-bold text-3xl leading-tight md:text-4xl text-ink-900',
  [TypographyVariant.HEADLINE]: 'font-display font-bold text-3xl leading-tight text-ink-900',
  [TypographyVariant.SUBTITLE]: 'font-semibold text-base md:text-lg text-ink-900',
  [TypographyVariant.ACCENT]: 'font-semibold text-sm md:text-base text-ink-800',
  [TypographyVariant.BODY]: 'font-normal text-sm md:text-base text-ink-700',
  [TypographyVariant.BODY_SEMIBOLD]: 'font-semibold text-sm md:text-base text-ink-800',
  [TypographyVariant.BODY_BOLD]: 'font-bold text-sm md:text-base text-ink-900',
  [TypographyVariant.HELPER]: 'font-normal text-xs md:text-sm text-ink-500',
  [TypographyVariant.LINK]: 'font-medium text-sm md:text-base text-brand-700 hover:underline',
  [TypographyVariant.ERROR]: 'font-normal text-xs md:text-sm text-danger',
};

const VARIANT_TAGS: Record<TypographyVariant, TypographyTag> = {
  [TypographyVariant.DISPLAY]: 'h1',
  [TypographyVariant.TITLE]: 'h2',
  [TypographyVariant.EYEBROW]: 'p',
  [TypographyVariant.HEADER]: 'h1',
  [TypographyVariant.HEADLINE]: 'h1',
  [TypographyVariant.SUBTITLE]: 'h2',
  [TypographyVariant.ACCENT]: 'h3',
  [TypographyVariant.BODY]: 'p',
  [TypographyVariant.BODY_SEMIBOLD]: 'p',
  [TypographyVariant.BODY_BOLD]: 'p',
  [TypographyVariant.HELPER]: 'p',
  [TypographyVariant.LINK]: 'p',
  [TypographyVariant.ERROR]: 'span',
};

interface TypographyProps {
  variant?: TypographyVariant;
  className?: string;
  children: React.ReactNode;
  /** Cambia la etiqueta HTML sin cambiar el estilo. */
  as?: TypographyTag;
  /** Fuerza <span> para texto dentro de una línea. */
  inline?: boolean;
  title?: string;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = TypographyVariant.BODY,
  className,
  children,
  as,
  inline = false,
  title,
}) => {
  const Tag = as ?? (inline ? 'span' : VARIANT_TAGS[variant]);

  return React.createElement(
    Tag,
    { className: tailwind(VARIANT_STYLES[variant], className), title },
    children,
  );
};
