import { useEffect, useRef } from 'react';
import { OG_COLORS } from '@/shared/design/og-palette';

const CONFETTI_COLORS = [OG_COLORS.brand, OG_COLORS.pine, OG_COLORS.cream, OG_COLORS.gold];
const MAIN_BURST = {
  particleCount: 90,
  spread: 80,
  startVelocity: 45,
  origin: { x: 0.5, y: 0.35 },
};
const SIDE_BURST = { particleCount: 35, spread: 60, startVelocity: 40 };
const SIDE_BURST_DELAY_MS = 180;
const LEFT_ORIGIN = { x: 0, y: 0.6 };
const RIGHT_ORIGIN = { x: 1, y: 0.6 };
const LEFT_ANGLE = 60;
const RIGHT_ANGLE = 120;

/** Una explosión de confeti al montar con `isActive`; respeta prefers-reduced-motion. */
export function useConfettiBurst(isActive: boolean) {
  const hasFired = useRef(false);

  useEffect(() => {
    if (!isActive || hasFired.current) return;
    hasFired.current = true;

    import('canvas-confetti').then(({ default: confetti }) => {
      const base = { colors: CONFETTI_COLORS, disableForReducedMotion: true };
      confetti({ ...base, ...MAIN_BURST });
      setTimeout(() => {
        confetti({ ...base, ...SIDE_BURST, angle: LEFT_ANGLE, origin: LEFT_ORIGIN });
        confetti({ ...base, ...SIDE_BURST, angle: RIGHT_ANGLE, origin: RIGHT_ORIGIN });
      }, SIDE_BURST_DELAY_MS);
    });
  }, [isActive]);
}
