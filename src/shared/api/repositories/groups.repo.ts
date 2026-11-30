import { and, eq, isNull } from 'drizzle-orm';
import type { Database } from '@/db/client';
import { groups } from '@/db/schema';

const GROUP_COLUMNS = {
  id: groups.id,
  slug: groups.slug,
  name: groups.name,
  budgetAmount: groups.budgetAmount,
  exchangeDate: groups.exchangeDate,
  drawnAt: groups.drawnAt,
};

export type GroupRow = {
  id: string;
  slug: string;
  name: string;
  budgetAmount: number | null;
  exchangeDate: string | null;
  drawnAt: Date | null;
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

/** Marca el sorteo solo si no estaba hecho: dos "Sortear" a la vez no se pisan. */
export function markGroupDrawnQuery(db: Database, groupId: string) {
  return db
    .update(groups)
    .set({ drawnAt: new Date() })
    .where(and(eq(groups.id, groupId), isNull(groups.drawnAt)));
}

export function clearGroupDrawnQuery(db: Database, groupId: string) {
  return db.update(groups).set({ drawnAt: null }).where(eq(groups.id, groupId));
}
