import { and, asc, count, eq, exists, isNull, sql } from 'drizzle-orm';
import type { Database } from '@/db/client';
import { groups, participants } from '@/db/schema';

export type AdminParticipantRow = {
  id: string;
  name: string;
  claimed: boolean;
  hasWishlist: boolean;
};
export type MyParticipantRow = {
  id: string;
  name: string;
  wishlist: string;
  receiverId: string | null;
};

export async function listParticipantsForAdmin(
  db: Database,
  groupId: string,
): Promise<AdminParticipantRow[]> {
  const rows = await db
    .select({
      id: participants.id,
      name: participants.name,
      claimTokenHash: participants.claimTokenHash,
      wishlist: participants.wishlist,
    })
    .from(participants)
    .where(eq(participants.groupId, groupId))
    .orderBy(asc(participants.createdAt), asc(participants.name));
  return rows.map(({ claimTokenHash, wishlist, ...row }) => ({
    ...row,
    claimed: claimTokenHash !== null,
    hasWishlist: wishlist.trim() !== '',
  }));
}

export function listFreeParticipants(db: Database, groupId: string) {
  return db
    .select({ id: participants.id, name: participants.name })
    .from(participants)
    .where(and(eq(participants.groupId, groupId), isNull(participants.claimTokenHash)))
    .orderBy(asc(participants.name));
}

export function listParticipantIds(db: Database, groupId: string) {
  return db
    .select({ id: participants.id })
    .from(participants)
    .where(eq(participants.groupId, groupId));
}

/** La persona dueña de una cookie de reclamo, dentro de ese grupo. */
export async function findParticipantByClaimHash(
  db: Database,
  groupId: string,
  claimTokenHash: string,
): Promise<MyParticipantRow | undefined> {
  const [row] = await db
    .select({
      id: participants.id,
      name: participants.name,
      wishlist: participants.wishlist,
      receiverId: participants.receiverId,
    })
    .from(participants)
    .where(and(eq(participants.groupId, groupId), eq(participants.claimTokenHash, claimTokenHash)));
  return row;
}

/** Lo que hace falta para firmar o verificar una llave; sin fila si la persona no es del grupo. */
export async function findRecoveryMaterial(
  db: Database,
  groupId: string,
  participantId: string,
): Promise<{ adminTokenHash: string; claimTokenHash: string | null } | undefined> {
  const [row] = await db
    .select({ adminTokenHash: groups.adminTokenHash, claimTokenHash: participants.claimTokenHash })
    .from(participants)
    .innerJoin(groups, eq(groups.id, participants.groupId))
    .where(and(eq(participants.id, participantId), eq(participants.groupId, groupId)));
  return row;
}

export async function findParticipantInGroup(
  db: Database,
  groupId: string,
  participantId: string,
): Promise<{ id: string; name: string; wishlist: string } | undefined> {
  const [row] = await db
    .select({ id: participants.id, name: participants.name, wishlist: participants.wishlist })
    .from(participants)
    .where(and(eq(participants.id, participantId), eq(participants.groupId, groupId)));
  return row;
}

export async function countParticipants(db: Database, groupId: string): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(participants)
    .where(eq(participants.groupId, groupId));
  return row.total;
}

/** Sin fila si el nombre ya existía en el grupo (índice único sobre `name_key`). */
export async function insertParticipant(
  db: Database,
  values: { groupId: string; name: string; nameKey: string },
): Promise<{ id: string; name: string } | undefined> {
  const [row] = await db
    .insert(participants)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: participants.id, name: participants.name });
  return row;
}

export async function listParticipantNameKeys(db: Database, groupId: string): Promise<string[]> {
  const rows = await db
    .select({ nameKey: participants.nameKey })
    .from(participants)
    .where(eq(participants.groupId, groupId));
  return rows.map((row) => row.nameKey);
}

/** Inserta todo en una sola consulta; devuelve solo lo que entró (el resto chocó con el índice único). */
export async function insertParticipants(
  db: Database,
  values: { groupId: string; name: string; nameKey: string }[],
): Promise<{ id: string; name: string; nameKey: string }[]> {
  if (values.length === 0) return [];
  return db
    .insert(participants)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: participants.id, name: participants.name, nameKey: participants.nameKey });
}

export async function deleteParticipant(
  db: Database,
  groupId: string,
  participantId: string,
): Promise<boolean> {
  const rows = await db
    .delete(participants)
    .where(and(eq(participants.id, participantId), eq(participants.groupId, groupId)))
    .returning({ id: participants.id });
  return rows.length > 0;
}

/** El `WHERE claim_token_hash IS NULL` hace de candado: de dos reclamos simultáneos gana uno. */
export async function claimParticipant(
  db: Database,
  groupId: string,
  participantId: string,
  claimTokenHash: string,
): Promise<boolean> {
  const rows = await db
    .update(participants)
    .set({ claimTokenHash, claimedAt: new Date() })
    .where(
      and(
        eq(participants.id, participantId),
        eq(participants.groupId, groupId),
        isNull(participants.claimTokenHash),
      ),
    )
    .returning({ id: participants.id });
  return rows.length > 0;
}

/** Libera el nombre y conserva la lista de deseos. */
export async function releaseParticipant(
  db: Database,
  groupId: string,
  participantId: string,
): Promise<boolean> {
  const rows = await db
    .update(participants)
    .set({ claimTokenHash: null, claimedAt: null })
    .where(and(eq(participants.id, participantId), eq(participants.groupId, groupId)))
    .returning({ id: participants.id });
  return rows.length > 0;
}

export async function updateWishlistByClaimHash(
  db: Database,
  groupId: string,
  claimTokenHash: string,
  wishlist: string,
): Promise<boolean> {
  const rows = await db
    .update(participants)
    .set({ wishlist })
    .where(and(eq(participants.groupId, groupId), eq(participants.claimTokenHash, claimTokenHash)))
    .returning({ id: participants.id });
  return rows.length > 0;
}

/** Verdadero solo mientras el grupo no se haya sorteado: un sorteo ya marcado no se pisa. */
function groupNotDrawn(db: Database, groupId: string) {
  return exists(
    db
      .select({ one: sql`1` })
      .from(groups)
      .where(and(eq(groups.id, groupId), isNull(groups.drawnAt))),
  );
}

export function setReceiverQuery(
  db: Database,
  groupId: string,
  giverId: string,
  receiverId: string | null,
) {
  return db
    .update(participants)
    .set({ receiverId })
    .where(
      and(
        eq(participants.id, giverId),
        eq(participants.groupId, groupId),
        groupNotDrawn(db, groupId),
      ),
    );
}

/** Limpia los receptores solo si el grupo sigue sin sortear (no toca un sorteo ajeno ya marcado). */
export function clearUndrawnReceiversQuery(db: Database, groupId: string) {
  return db
    .update(participants)
    .set({ receiverId: null })
    .where(and(eq(participants.groupId, groupId), groupNotDrawn(db, groupId)));
}

export function clearReceiversQuery(db: Database, groupId: string) {
  return db.update(participants).set({ receiverId: null }).where(eq(participants.groupId, groupId));
}
