import type { Database } from './client';

type BatchQuery = PromiseLike<unknown>;

interface BatchCapable {
  batch: (queries: [BatchQuery, ...BatchQuery[]]) => Promise<unknown>;
}

function supportsBatch(db: unknown): db is BatchCapable {
  return typeof db === 'object' && db !== null && 'batch' in db && typeof db.batch === 'function';
}

/**
 * Corre varias escrituras juntas: en Neon es un `db.batch` (una transacción). Un cliente sin
 * `batch` (el PGlite de las pruebas) las ejecuta en orden.
 */
export async function runBatch(db: Database, queries: [BatchQuery, ...BatchQuery[]]) {
  if (supportsBatch(db)) {
    await db.batch(queries);
    return;
  }
  for (const query of queries) await query;
}
