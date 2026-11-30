import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import type { Database } from '@/db/client';
import * as schema from '@/db/schema';

const MIGRATIONS_FOLDER = path.resolve(process.cwd(), 'drizzle');

/**
 * Base en memoria con las migraciones reales. Los services reciben `Database` (neon-http);
 * PGlite expone la misma API de consultas, pero no `batch`, que `runBatch` suple.
 */
export async function createTestDb(): Promise<{ db: Database; close: () => Promise<void> }> {
  const client = new PGlite();
  const pgliteDb = drizzle(client, { schema });
  await migrate(pgliteDb, { migrationsFolder: MIGRATIONS_FOLDER });
  return { db: pgliteDb as unknown as Database, close: () => client.close() };
}
