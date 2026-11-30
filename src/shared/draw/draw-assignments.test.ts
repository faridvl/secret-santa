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
  describe('rendimiento y casos imposibles', () => {
    const MAX_MS = 100;
    const names = (total: number) => Array.from({ length: total }, (_, index) => `P${index}`);
    const timed = (action: () => void): number => {
      const start = performance.now();
      action();
      return performance.now() - start;
    };

    it('50 personas con una excluida de todas las demás: DRAW_IMPOSSIBLE en menos de 100 ms', () => {
      const ids = names(50);
      const exclusions = ids.slice(1).map((id) => ({ a: ids[0], b: id }));
      let code: ErrorCode | null = null;
      const elapsed = timed(() => {
        code = drawError(ids, exclusions);
      });
      expect(code).toBe(ErrorCode.DRAW_IMPOSSIBLE);
      expect(elapsed).toBeLessThan(MAX_MS);
    });

    it('15 personas con una familia de 8 que se excluye entre sí: DRAW_IMPOSSIBLE en menos de 100 ms', () => {
      const ids = names(15);
      const family = ids.slice(0, 8);
      const exclusions: Exclusion[] = [];
      for (let first = 0; first < family.length; first++) {
        for (let second = first + 1; second < family.length; second++) {
          exclusions.push({ a: family[first], b: family[second] });
        }
      }
      let code: ErrorCode | null = null;
      const elapsed = timed(() => {
        code = drawError(ids, exclusions);
      });
      expect(code).toBe(ErrorCode.DRAW_IMPOSSIBLE);
      expect(elapsed).toBeLessThan(MAX_MS);
    });

    it('50 personas en dos familias de 25 que se excluyen entre sí: 200 corridas válidas y rápidas', () => {
      const ids = names(50);
      const exclusions: Exclusion[] = [];
      for (const family of [ids.slice(0, 25), ids.slice(25)]) {
        for (let first = 0; first < family.length; first++) {
          for (let second = first + 1; second < family.length; second++) {
            exclusions.push({ a: family[first], b: family[second] });
          }
        }
      }
      for (let run = 0; run < 200; run++) {
        let result = new Map<string, string>();
        const elapsed = timed(() => {
          result = drawAssignments(ids, exclusions);
        });
        expect(elapsed).toBeLessThan(MAX_MS);
        assertValid(ids, exclusions, result);
      }
    });

    it('100 personas sin exclusiones: válida y rápida', () => {
      const ids = names(100);
      let result = new Map<string, string>();
      const elapsed = timed(() => {
        result = drawAssignments(ids, []);
      });
      expect(elapsed).toBeLessThan(MAX_MS);
      assertValid(ids, [], result);
    });
  });
});
