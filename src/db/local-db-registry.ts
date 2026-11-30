import type { Database } from './client';

export const PGLITE_URL_PREFIX = 'pglite://';

// globalThis: Next carga instrumentation y route handlers en bundles distintos, y PGlite
// no admite dos instancias sobre la misma carpeta. Este archivo no importa PGlite para que
// el bundle de producción no lo arrastre.
const globalForLocalDb = globalThis as typeof globalThis & {
  __secretSantaLocalDb?: Database;
};

export function isPgliteUrl(databaseUrl: string): boolean {
  return databaseUrl.startsWith(PGLITE_URL_PREFIX);
}

export function setLocalDb(db: Database): void {
  globalForLocalDb.__secretSantaLocalDb = db;
}

export function getLocalDb(): Database {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('PGlite no se puede usar con NODE_ENV=production.');
  }
  const db = globalForLocalDb.__secretSantaLocalDb;
  if (!db) throw new Error('PGlite no está listo: el servidor debe arrancar con instrumentation.');
  return db;
}
