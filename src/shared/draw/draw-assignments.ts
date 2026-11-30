import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

/** Par que no se puede regalar entre sí; vale en los dos sentidos. */
export interface Exclusion {
  a: string;
  b: string;
}

const MIN_PARTICIPANTS = 3;

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function buildForbidden(exclusions: readonly Exclusion[]): Map<string, Set<string>> {
  const forbidden = new Map<string, Set<string>>();
  const add = (from: string, to: string) => {
    const set = forbidden.get(from) ?? new Set<string>();
    set.add(to);
    forbidden.set(from, set);
  };
  for (const { a, b } of exclusions) {
    add(a, b);
    add(b, a);
  }
  return forbidden;
}

/**
 * Asigna a cada participante a quién le regala: nadie a sí mismo, nadie dos veces como receptor
 * y respetando las exclusiones en ambos sentidos. Backtracking con candidatos barajados: el
 * resultado es aleatorio y, si existe alguna asignación válida, la encuentra.
 */
export function drawAssignments(
  participantIds: readonly string[],
  exclusions: readonly Exclusion[],
  random: () => number = Math.random,
): Map<string, string> {
  const t = getT();
  if (participantIds.length < MIN_PARTICIPANTS) {
    throw new AppError(ErrorCode.DRAW_MIN_PARTICIPANTS, t(TEXT.DRAW.ERRORS.MIN_PARTICIPANTS));
  }

  const forbidden = buildForbidden(exclusions);
  const givers = shuffle(participantIds, random);
  const taken = new Set<string>();
  const assignments = new Map<string, string>();

  const assign = (position: number): boolean => {
    if (position === givers.length) return true;
    const giver = givers[position];
    const blocked = forbidden.get(giver);
    for (const receiver of shuffle(participantIds, random)) {
      if (receiver === giver || taken.has(receiver) || blocked?.has(receiver)) continue;
      assignments.set(giver, receiver);
      taken.add(receiver);
      if (assign(position + 1)) return true;
      assignments.delete(giver);
      taken.delete(receiver);
    }
    return false;
  };

  if (!assign(0)) {
    throw new AppError(ErrorCode.DRAW_IMPOSSIBLE, t(TEXT.DRAW.ERRORS.IMPOSSIBLE));
  }
  return assignments;
}
