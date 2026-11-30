import React from 'react';
import { tailwind } from '@/utils/tailwind-utils';

const SWAG_WIDTH = 100;
const SWAG_COUNT = 4;
const VIEW_WIDTH = SWAG_WIDTH * SWAG_COUNT;
const VIEW_HEIGHT = 34;

/** Cada tramo cuelga entre dos puntos de y=4 y baja hasta y=26 en el centro. */
const WIRE_PATH = Array.from(
  { length: SWAG_COUNT },
  (_, index) =>
    `${index === 0 ? 'M0 4 ' : ''}Q${index * SWAG_WIDTH + 50} 26 ${(index + 1) * SWAG_WIDTH} 4`,
).join(' ');

/** Posición de las tres luces de un tramo (calculadas sobre la curva). */
const BULBS_IN_SWAG = [
  { x: 25, y: 12 },
  { x: 50, y: 15 },
  { x: 75, y: 12 },
];

const BULB_COLORS = ['text-brand', 'text-gold', 'text-pine', 'text-info'];

const BULBS = Array.from({ length: SWAG_COUNT }, (_, swag) =>
  BULBS_IN_SWAG.map((bulb) => ({ x: swag * SWAG_WIDTH + bulb.x, y: bulb.y })),
).flat();

interface LightsGarlandProps {
  className?: string;
}

/** Guirnalda de luces para el borde superior de la pantalla. */
export const LightsGarland: React.FC<LightsGarlandProps> = ({ className }) => (
  <svg
    viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
    aria-hidden
    focusable="false"
    className={tailwind('block h-auto w-full', className)}
  >
    <path d={WIRE_PATH} fill="none" strokeWidth="1.5" className="stroke-pine-700" />
    {BULBS.map((bulb, index) => (
      <g key={`${bulb.x}`} className={BULB_COLORS[index % BULB_COLORS.length]}>
        <rect
          x={bulb.x - 1.5}
          y={bulb.y - 1}
          width="3"
          height="4"
          rx="1"
          className="fill-ink-500"
        />
        <ellipse cx={bulb.x} cy={bulb.y + 6} rx="3.5" ry="5" fill="currentColor" />
        <ellipse
          cx={bulb.x - 1}
          cy={bulb.y + 4.5}
          rx="1"
          ry="1.6"
          className="fill-white"
          opacity="0.7"
        />
      </g>
    ))}
  </svg>
);
