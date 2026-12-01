import { date, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const groups = pgTable('groups', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  adminTokenHash: text('admin_token_hash').notNull().unique(),
  /** Monto sugerido en colones; sin decimales. */
  budgetAmount: integer('budget_amount'),
  exchangeDate: date('exchange_date'),
  /** Null mientras el sorteo no se ha hecho; después el grupo ya no admite cambios. */
  drawnAt: timestamp('drawn_at', { withTimezone: true }),
  /** Instante límite para editar las listas de deseos; null = sin límite. Aplica también con el sorteo hecho. */
  wishlistDeadline: timestamp('wishlist_deadline', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
