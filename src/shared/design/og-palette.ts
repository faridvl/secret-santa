/**
 * Copia de los valores de `@theme` en globals.css: `ImageResponse` renderiza con Satori y no lee
 * CSS ni clases de Tailwind. Al cambiar un tono en globals.css, cambiarlo también aquí.
 */
export const OG_COLORS = {
  brand: '#b3262d',
  brand700: '#7d1a20',
  brand100: '#fbe3e3',
  pine: '#1f6b45',
  // Solo para el confeti; no existe como token en globals.css.
  gold: '#d9a441',
  pine700: '#154a30',
  cream: '#faf4e8',
  cream50: '#fffdf8',
  cream300: '#e4d6b8',
  ink900: '#1c1814',
  ink500: '#7a7266',
} as const;
