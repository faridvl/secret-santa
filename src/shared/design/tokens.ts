/**
 * Significado de cada token de color. Los valores viven en globals.css; aquí se nombran por
 * función, para que cambiar un tono no obligue a tocar cada pantalla.
 *
 * `brand` (rojo navideño) es el único acento de acción: botones primarios, foco, activo.
 * `pine` (verde) es apoyo: confirmaciones y detalles del regalo. `cream` es el fondo y las
 * tarjetas; `ink` es el texto y los bordes, en grises cálidos. `gold` (dorado) y `frost`
 * (escarcha) son solo decoración navideña: estrellas, lazos, luces y copos; nunca texto.
 */

export enum SurfaceToken {
  APP = 'bg-cream',
  CARD = 'bg-cream-50',
  MUTED = 'bg-cream-200',
  ACCENT = 'bg-brand-50',
  SUPPORT = 'bg-pine-50',
}

export enum TextToken {
  STRONG = 'text-ink-900',
  DEFAULT = 'text-ink-700',
  MUTED = 'text-ink-500',
  ACCENT = 'text-brand-700',
  SUPPORT = 'text-pine-700',
  INVERSE = 'text-cream-50',
}

export enum BorderToken {
  DEFAULT = 'border-cream-300',
  SUBTLE = 'border-cream-200',
  STRONG = 'border-ink-300',
}

/** Uno para controles (inputs, botones, chips) y otro para contenedores (tarjetas, modales). */
export enum RadiusToken {
  CONTROL = 'rounded-lg',
  CONTAINER = 'rounded-card',
  PILL = 'rounded-full',
}

export const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

export const TRANSITION = 'transition-colors duration-150';

/** Estados de negocio de un grupo: sorteo pendiente o hecho. */
export enum StatusTone {
  PENDING = 'PENDING',
  DONE = 'DONE',
}

export const STATUS_STYLES: Record<StatusTone, string> = {
  [StatusTone.PENDING]: 'bg-warning/15 text-ink-800',
  [StatusTone.DONE]: 'bg-success/10 text-success',
};
