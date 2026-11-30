import { describe, expect, it } from 'vitest';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { drawAssignments, type Exclusion } from './draw-assignments';

function assertValid(
  ids: string[],
  exclusions: Exclusion[],
  assignments: Map<string, string>,
): void {
  expect([...assignments.keys()].sort()).toEqual([...ids].sort());
  expect([...assignments.values()].sort()).toEqual([...ids].sort());
  for (const [giver, receiver] of assignments) {
    expect(receiver).not.toBe(giver);
    const excluded = exclusions.some(
      (pair) =>
        (pair.a === giver && pair.b === receiver) || (pair.a === receiver && pair.b === giver),
    );
    expect(excluded).toBe(false);
  }
}

function drawError(ids: string[], exclusions: Exclusion[]): ErrorCode | null {
  try {
    drawAssignments(ids, exclusions);
    return null;
  } catch (error) {
    return error instanceof AppError ? error.code : null;
  }
}

describe('drawAssignments', () => {
  it('reparte 3 personas sin exclusiones: nadie a sí mismo y cada uno recibe una vez', () => {
    const ids = ['A', 'B', 'C'];
    const result = drawAssignments(ids, []);
    expect(result.size).toBe(3);
    assertValid(ids, [], result);
  });

  it('con A-B y C-D excluidos, A y B le dan a C o D, y C y D le dan a A o B', () => {
    const ids = ['A', 'B', 'C', 'D'];
    const exclusions: Exclusion[] = [
      { a: 'A', b: 'B' },
      { a: 'C', b: 'D' },
    ];
    for (let run = 0; run < 100; run++) {
      const result = drawAssignments(ids, exclusions);
      assertValid(ids, exclusions, result);
      expect(['C', 'D']).toContain(result.get('A'));
      expect(['C', 'D']).toContain(result.get('B'));
      expect(['A', 'B']).toContain(result.get('C'));
      expect(['A', 'B']).toContain(result.get('D'));
    }
  });

  it('con 3 personas y A-B excluidos lanza DRAW_IMPOSSIBLE', () => {
    expect(drawError(['A', 'B', 'C'], [{ a: 'A', b: 'B' }])).toBe(ErrorCode.DRAW_IMPOSSIBLE);
  });

  it('con 2 personas lanza DRAW_MIN_PARTICIPANTS', () => {
    expect(drawError(['A', 'B'], [])).toBe(ErrorCode.DRAW_MIN_PARTICIPANTS);
  });

  it('con 10 personas y 1000 corridas todas son válidas y hay más de un resultado', () => {
    const ids = Array.from({ length: 10 }, (_, index) => `P${index}`);
    const distinct = new Set<string>();
    for (let run = 0; run < 1000; run++) {
      const result = drawAssignments(ids, []);
      assertValid(ids, [], result);
      distinct.add(ids.map((id) => result.get(id)).join(','));
    }
    expect(distinct.size).toBeGreaterThanOrEqual(2);
  });

  it('si A está excluido de B, C y D (5 personas), A le regala a E', () => {
    const ids = ['A', 'B', 'C', 'D', 'E'];
    const exclusions: Exclusion[] = [
      { a: 'A', b: 'B' },
      { a: 'A', b: 'C' },
      { a: 'A', b: 'D' },
    ];
    for (let run = 0; run < 100; run++) {
      const result = drawAssignments(ids, exclusions);
      assertValid(ids, exclusions, result);
      expect(result.get('A')).toBe('E');
    }
  });

  it('acepta un generador aleatorio propio para que el resultado sea reproducible', () => {
    const ids = ['A', 'B', 'C', 'D'];
    const first = drawAssignments(ids, [], () => 0);
    const second = drawAssignments(ids, [], () => 0);
    expect([...first]).toEqual([...second]);
  });
});
