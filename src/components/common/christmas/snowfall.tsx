import React from 'react';

interface Snowflake {
  /** Posición horizontal en % del ancho. */
  left: number;
  /** Diámetro en px. */
  size: number;
  durationSeconds: number;
  delaySeconds: number;
  /** Cuánto se mece a cada lado, en px, y cuánto tarda en ir de un lado al otro. */
  swayPx: number;
  swaySeconds: number;
}

/** Valores fijos (no aleatorios) para que el servidor y el cliente pinten lo mismo. */
const SNOWFLAKES: Snowflake[] = [
  { left: 4, size: 5, durationSeconds: 16, delaySeconds: 0, swayPx: 26, swaySeconds: 3.5 },
  { left: 12, size: 3, durationSeconds: 12, delaySeconds: 4, swayPx: 18, swaySeconds: 2.8 },
  { left: 21, size: 6, durationSeconds: 18, delaySeconds: 9, swayPx: 32, swaySeconds: 4.2 },
  { left: 30, size: 4, durationSeconds: 14, delaySeconds: 2, swayPx: 22, swaySeconds: 3.2 },
  { left: 39, size: 3, durationSeconds: 11, delaySeconds: 7, swayPx: 16, swaySeconds: 2.6 },
  { left: 48, size: 5, durationSeconds: 17, delaySeconds: 11, swayPx: 28, swaySeconds: 3.9 },
  { left: 57, size: 4, durationSeconds: 13, delaySeconds: 1, swayPx: 20, swaySeconds: 3 },
  { left: 65, size: 6, durationSeconds: 19, delaySeconds: 6, swayPx: 34, swaySeconds: 4.5 },
  { left: 73, size: 3, durationSeconds: 12, delaySeconds: 10, swayPx: 18, swaySeconds: 2.9 },
  { left: 81, size: 5, durationSeconds: 15, delaySeconds: 3, swayPx: 26, swaySeconds: 3.6 },
  { left: 89, size: 4, durationSeconds: 14, delaySeconds: 8, swayPx: 22, swaySeconds: 3.3 },
  { left: 96, size: 6, durationSeconds: 18, delaySeconds: 5, swayPx: 30, swaySeconds: 4.1 },
];

/** Nieve suave de fondo: detrás del contenido, sin recibir toques y quieta (oculta) si se pide menos movimiento. */
export const Snowfall: React.FC = () => (
  <div
    aria-hidden
    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden motion-reduce:hidden"
  >
    {SNOWFLAKES.map((flake) => (
      // El de afuera baja y el de adentro se mece: dos animaciones separadas dan la caída ondulada.
      <span
        key={flake.left}
        className="absolute top-0 animate-snow-fall"
        style={
          {
            left: `${flake.left}%`,
            '--snow-duration': `${flake.durationSeconds}s`,
            '--snow-delay': `-${flake.delaySeconds}s`,
          } as React.CSSProperties
        }
      >
        <span
          className="block animate-snow-sway rounded-full bg-frost"
          style={
            {
              width: flake.size,
              height: flake.size,
              '--snow-sway': `${flake.swayPx}px`,
              '--snow-sway-duration': `${flake.swaySeconds}s`,
            } as React.CSSProperties
          }
        />
      </span>
    ))}
  </div>
);
