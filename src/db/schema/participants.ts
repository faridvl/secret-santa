import { sql } from 'drizzle-orm';
import { type AnyPgColumn, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { groups } from './groups';

export const participants = pgTable(
  'participants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    groupId: uuid('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    /** Null hasta que la persona entra con su enlace personal. */
    claimTokenHash: text('claim_token_hash'),
    claimedAt: timestamp('claimed_at', { withTimezone: true }),
    wishlist: text('wishlist').notNull().default(''),
    /** A quién le regala; se llena en el sorteo. */
    receiverId: uuid('receiver_id').references((): AnyPgColumn => participants.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // Un mismo nombre no se repite dentro del grupo, sin importar mayúsculas ni espacios de los bordes.
    uniqueIndex('participants_group_name_unique').on(
      table.groupId,
      sql`lower(trim(${table.name}))`,
    ),
  ],
);
