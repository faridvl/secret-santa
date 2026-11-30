import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import type { Database } from './client';
import { PGLITE_URL_PREFIX, setLocalDb } from './local-db-registry';
import * as schema from './schema';

function resolveDataDir(databaseUrl: string): string {
  const dataDir = databaseUrl.slice(PGLITE_URL_PREFIX.length);
  if (!dataDir) throw new Error('DATABASE_URL con pglite:// necesita una carpeta: pglite://./.pglite-data');
  return path.resolve(process.cwd(), dataDir);
}

/** Abre PGlite en disco y aplica las migraciones. Solo para desarrollo local. */
export async function initPglite(databaseUrl: string): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('PGlite no se puede usar con NODE_ENV=production.');
  }
  const db = drizzle(new PGlite(resolveDataDir(databaseUrl)), { schema });
  await migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle') });
  setLocalDb(db as unknown as Database);
}
