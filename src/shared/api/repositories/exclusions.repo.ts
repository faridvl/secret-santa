import { and, asc, count, eq, inArray, or } from 'drizzle-orm';
import type { Database } from '@/db/client';
import { exclusions, participants } from '@/db/schema';

export type ExclusionRow = { id: string; participantAId: string; participantBId: string };

export function listExclusions(db: Database, groupId: string): Promise<ExclusionRow[]> {
  return db
    .select({
      id: exclusions.id,
      participantAId: exclusions.participantAId,
      participantBId: exclusions.participantBId,
    })
    .from(exclusions)
    .where(eq(exclusions.groupId, groupId))
    .orderBy(asc(exclusions.id));
}

/** Cuántos de esos ids son realmente participantes del grupo. */
export async function countParticipantsInGroup(
  db: Database,
  groupId: string,
  participantIds: string[],
): Promise<number> {
  const rows = await db
    .select({ id: participants.id })
    .from(participants)
    .where(and(eq(participants.groupId, groupId), inArray(participants.id, participantIds)));
  return rows.length;
}

/** El par cuenta igual en cualquier orden. */
export async function exclusionExists(
  db: Database,
  groupId: string,
  participantAId: string,
  participantBId: string,
): Promise<boolean> {
  const rows = await db
    .select({ id: exclusions.id })
    .from(exclusions)
    .where(
      and(
        eq(exclusions.groupId, groupId),
        or(
          and(
            eq(exclusions.participantAId, participantAId),
            eq(exclusions.participantBId, participantBId),
          ),
          and(
            eq(exclusions.participantAId, participantBId),
            eq(exclusions.participantBId, participantAId),
          ),
        ),
      ),
    );
  return rows.length > 0;
}

export async function countExclusionsInGroup(db: Database, groupId: string): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(exclusions)
    .where(eq(exclusions.groupId, groupId));
  return row.total;
}

/** Sin fila si el par ya existía en cualquier orden (índice único sobre el par). */
export async function insertExclusion(
  db: Database,
  values: { groupId: string; participantAId: string; participantBId: string },
): Promise<ExclusionRow | undefined> {
  const [row] = await db.insert(exclusions).values(values).onConflictDoNothing().returning({
    id: exclusions.id,
    participantAId: exclusions.participantAId,
    participantBId: exclusions.participantBId,
  });
  return row;
}

export async function deleteExclusion(
  db: Database,
  groupId: string,
  exclusionId: string,
): Promise<boolean> {
  const rows = await db
    .delete(exclusions)
    .where(and(eq(exclusions.id, exclusionId), eq(exclusions.groupId, groupId)))
    .returning({ id: exclusions.id });
  return rows.length > 0;
}
