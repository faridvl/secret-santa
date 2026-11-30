import { describe, expect, it } from 'vitest';
import { joinNames } from '@/shared/utils/join-names';

const MAX_NAMES = 5;
const buildMoreLabel = (remaining: number) => `${remaining} más`;

describe('joinNames', () => {
  it('ordena y une dos nombres con "y"', () => {
    expect(joinNames(['Diego', 'Carla'], MAX_NAMES, buildMoreLabel)).toBe('Carla y Diego');
  });

  it('un solo nombre queda tal cual', () => {
    expect(joinNames(['Carla'], MAX_NAMES, buildMoreLabel)).toBe('Carla');
  });

  it('con exactamente el máximo no resume', () => {
    expect(joinNames(['E', 'D', 'C', 'B', 'A'], MAX_NAMES, buildMoreLabel)).toBe('A, B, C, D y E');
  });

  it('con más del máximo muestra cinco y "y N más"', () => {
    const names = ['G', 'F', 'E', 'D', 'C', 'B', 'A', 'H'];
    expect(joinNames(names, MAX_NAMES, buildMoreLabel)).toBe('A, B, C, D, E y 3 más');
  });
});
