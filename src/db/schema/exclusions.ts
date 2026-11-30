import { sql } from 'drizzle-orm';
import { pgTable, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { groups } from './groups';
import { participants } from './participants';

/** Par que no se pueden regalar entre sí; vale en los dos sentidos. */
export const exclusions = pgTable(
  'exclusions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    groupId: uuid('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    participantAId: uuid('participant_a_id')
      .notNull()
      .references(() => participants.id, { onDelete: 'cascade' }),
    participantBId: uuid('participant_b_id')
      .notNull()
      .references(() => participants.id, { onDelete: 'cascade' }),
  },
  (table) => [
    // El par es único sin importar el orden: A-B y B-A chocan.
    uniqueIndex('exclusions_group_pair_unique').on(
      table.groupId,
      sql`least(${table.participantAId}, ${table.participantBId})`,
      sql`greatest(${table.participantAId}, ${table.participantBId})`,
    ),
  ],
);
