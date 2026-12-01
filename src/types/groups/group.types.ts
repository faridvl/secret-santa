export interface FreeParticipant {
  id: string;
  name: string;
}

export interface MyParticipant {
  id: string;
  name: string;
  wishlist: string;
}

export interface MyReceiver {
  name: string;
  wishlist: string;
}

/** Lo que ve cualquier persona con el enlace del grupo; `me` y `receiver` solo con su cookie. */
export interface PublicGroup {
  name: string;
  budgetAmount: number | null;
  /** `YYYY-MM-DD`. */
  exchangeDate: string | null;
  /** Instante ISO 8601 en UTC; null = sin límite para editar las listas. */
  wishlistDeadline: string | null;
  isDrawn: boolean;
  freeParticipants: FreeParticipant[];
  me: MyParticipant | null;
  receiver: MyReceiver | null;
}

export interface AdminParticipant {
  id: string;
  name: string;
  claimed: boolean;
  hasWishlist: boolean;
}

/** Ruta relativa; el origin se antepone en el navegador. */
export interface RecoveryLink {
  path: string;
}

export interface AdminExclusion {
  id: string;
  participantAId: string;
  participantBId: string;
}

/** Vista del administrador: nunca incluye quién le regala a quién. */
export interface AdminGroup {
  slug: string;
  name: string;
  budgetAmount: number | null;
  exchangeDate: string | null;
  drawnAt: string | null;
  wishlistDeadline: string | null;
  participants: AdminParticipant[];
  exclusions: AdminExclusion[];
}

export interface WishlistDeadlinePayload {
  /** ISO 8601 con offset o UTC; null quita el límite. */
  wishlistDeadline: string | null;
}

export interface CreatedGroup {
  slug: string;
  /** Solo se devuelve aquí, una vez: en la base queda su SHA-256. */
  adminToken: string;
}

export interface DrawState {
  drawnAt: string | null;
}

export interface CreateGroupPayload {
  name: string;
  budgetAmount?: number | null;
  exchangeDate?: string | null;
}

export type UpdateGroupPayload = Partial<CreateGroupPayload>;

export interface AddParticipantPayload {
  name: string;
}

export interface AddParticipantsBulkPayload {
  names: string[];
}

export interface AddParticipantsBulkResult {
  added: string[];
  skipped: string[];
}

export interface ClaimPayload {
  participantId: string;
}

export interface WishlistPayload {
  wishlist: string;
}

export interface AddExclusionPayload {
  participantAId: string;
  participantBId: string;
}
