import { pgTable, uuid } from 'drizzle-orm/pg-core';
import { groups } from './groups';
import { participants } from './participants';

/** Par que no se pueden regalar entre sí; vale en los dos sentidos. */
export const exclusions = pgTable('exclusions', {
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
});
