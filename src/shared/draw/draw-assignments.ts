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
 * y respetando las exclusiones en ambos sentidos. Es un emparejamiento bipartito (Kuhn) entre
 * dadores y receptores permitidos; el orden aleatorio de dadores y candidatos da el azar. Si no
 * hay emparejamiento perfecto no existe asignación válida y falla de inmediato (sin backtracking
 * exponencial).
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
  const candidates = new Map<string, string[]>(
    givers.map((giver) => {
      const blocked = forbidden.get(giver);
      const allowed = participantIds.filter(
        (receiver) => receiver !== giver && !blocked?.has(receiver),
      );
      return [giver, shuffle(allowed, random)];
    }),
  );

  const giverByReceiver = new Map<string, string>();

  const tryAssign = (giver: string, visited: Set<string>): boolean => {
    for (const receiver of candidates.get(giver) ?? []) {
      if (visited.has(receiver)) continue;
      visited.add(receiver);
      const current = giverByReceiver.get(receiver);
      if (current === undefined || tryAssign(current, visited)) {
        giverByReceiver.set(receiver, giver);
        return true;
      }
    }
    return false;
  };

  for (const giver of givers) {
    if (!tryAssign(giver, new Set<string>())) {
      throw new AppError(ErrorCode.DRAW_IMPOSSIBLE, t(TEXT.DRAW.ERRORS.IMPOSSIBLE));
    }
  }

  const assignments = new Map<string, string>();
  for (const [receiver, giver] of giverByReceiver) assignments.set(giver, receiver);
  return assignments;
}
