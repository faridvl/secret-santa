import { and, count, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import type { Database } from '@/db/client';
import { groups, participants } from '@/db/schema';

const GROUP_COLUMNS = {
  id: groups.id,
  slug: groups.slug,
  name: groups.name,
  budgetAmount: groups.budgetAmount,
  exchangeDate: groups.exchangeDate,
  drawnAt: groups.drawnAt,
  wishlistDeadline: groups.wishlistDeadline,
};

export type GroupRow = {
  id: string;
  slug: string;
  name: string;
  budgetAmount: number | null;
  exchangeDate: string | null;
  drawnAt: Date | null;
  wishlistDeadline: Date | null;
};

/** Sin fila si el slug ya existía: quien llama genera otro y reintenta. */
export async function insertGroup(
  db: Database,
  values: {
    slug: string;
    name: string;
    adminTokenHash: string;
    budgetAmount: number | null;
    exchangeDate: string | null;
  },
): Promise<{ id: string } | undefined> {
  const [row] = await db
    .insert(groups)
    .values(values)
    .onConflictDoNothing({ target: groups.slug })
    .returning({ id: groups.id });
  return row;
}

export async function findGroupBySlug(db: Database, slug: string): Promise<GroupRow | undefined> {
  const [row] = await db.select(GROUP_COLUMNS).from(groups).where(eq(groups.slug, slug));
  return row;
}

export async function findGroupByAdminTokenHash(
  db: Database,
  adminTokenHash: string,
): Promise<GroupRow | undefined> {
  const [row] = await db
    .select(GROUP_COLUMNS)
    .from(groups)
    .where(eq(groups.adminTokenHash, adminTokenHash));
  return row;
}

export async function updateGroup(
  db: Database,
  groupId: string,
  values: { name?: string; budgetAmount?: number | null; exchangeDate?: string | null },
): Promise<void> {
  if (Object.keys(values).length === 0) return;
  await db.update(groups).set(values).where(eq(groups.id, groupId));
}

/** Solo toca la fecha límite: sirve también con el sorteo hecho. */
export async function updateGroupWishlistDeadline(
  db: Database,
  groupId: string,
  wishlistDeadline: Date | null,
): Promise<void> {
  await db.update(groups).set({ wishlistDeadline }).where(eq(groups.id, groupId));
}

/**
 * Marca el sorteo solo si el grupo sigue sin sortear y todos sus participantes (ni uno más ni uno
 * menos) tienen receptor, igual al número de asignaciones calculadas. Devuelve la fila marcada: sin
 * filas, otro sorteo ganó o los participantes cambiaron.
 */
export function markGroupDrawnQuery(db: Database, groupId: string, expectedAssignments: number) {
  const countParticipants = (onlyAssigned: boolean) =>
    db
      .select({ total: count() })
      .from(participants)
      .where(
        and(
          eq(participants.groupId, groupId),
          onlyAssigned ? isNotNull(participants.receiverId) : undefined,
        ),
      );
  return db
    .update(groups)
    .set({ drawnAt: new Date() })
    .where(
      and(
        eq(groups.id, groupId),
        isNull(groups.drawnAt),
        sql`(${countParticipants(true)}) = (${countParticipants(false)})`,
        sql`(${countParticipants(false)}) = ${expectedAssignments}`,
      ),
    )
    .returning({ id: groups.id });
}

export function clearGroupDrawnQuery(db: Database, groupId: string) {
  return db.update(groups).set({ drawnAt: null }).where(eq(groups.id, groupId));
}
