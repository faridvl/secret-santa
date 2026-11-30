import React from 'react';

interface Snowflake {
  /** Posición horizontal en % del ancho. */
  left: number;
  /** Diámetro en px. */
  size: number;
  durationSeconds: number;
  delaySeconds: number;
}

/** Valores fijos (no aleatorios) para que el servidor y el cliente pinten lo mismo. */
const SNOWFLAKES: Snowflake[] = [
  { left: 4, size: 5, durationSeconds: 16, delaySeconds: 0 },
  { left: 12, size: 3, durationSeconds: 12, delaySeconds: 4 },
  { left: 21, size: 6, durationSeconds: 18, delaySeconds: 9 },
  { left: 30, size: 4, durationSeconds: 14, delaySeconds: 2 },
  { left: 39, size: 3, durationSeconds: 11, delaySeconds: 7 },
  { left: 48, size: 5, durationSeconds: 17, delaySeconds: 11 },
  { left: 57, size: 4, durationSeconds: 13, delaySeconds: 1 },
  { left: 65, size: 6, durationSeconds: 19, delaySeconds: 6 },
  { left: 73, size: 3, durationSeconds: 12, delaySeconds: 10 },
  { left: 81, size: 5, durationSeconds: 15, delaySeconds: 3 },
  { left: 89, size: 4, durationSeconds: 14, delaySeconds: 8 },
  { left: 96, size: 6, durationSeconds: 18, delaySeconds: 5 },
];

/** Nieve suave de fondo: detrás del contenido, sin recibir toques y quieta (oculta) si se pide menos movimiento. */
export const Snowfall: React.FC = () => (
  <div
    aria-hidden
    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden"
  >
    {SNOWFLAKES.map((flake) => (
      <span
        key={flake.left}
        className="absolute top-0 animate-snow-fall rounded-full bg-frost"
        style={
          {
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
            '--snow-duration': `${flake.durationSeconds}s`,
            '--snow-delay': `-${flake.delaySeconds}s`,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);
