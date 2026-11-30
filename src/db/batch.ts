import type { Database } from './client';

type BatchQuery = PromiseLike<unknown>;

interface BatchCapable {
  batch: (queries: [BatchQuery, ...BatchQuery[]]) => Promise<unknown>;
}

function supportsBatch(db: unknown): db is BatchCapable {
  return typeof db === 'object' && db !== null && 'batch' in db && typeof db.batch === 'function';
}

// Sin transacción real, dos lotes en secuencia podrían intercalar sus escrituras: se encolan por base.
const queues = new WeakMap<object, Promise<unknown>>();

/**
 * Corre varias escrituras juntas y devuelve el resultado de cada una: en Neon es un `db.batch`
 * (una transacción). Un cliente sin `batch` (el PGlite de las pruebas) las ejecuta en orden y un
 * lote a la vez, para comportarse como la transacción.
 */
export async function runBatch(
  db: Database,
  queries: [BatchQuery, ...BatchQuery[]],
): Promise<unknown[]> {
  if (supportsBatch(db)) return (await db.batch(queries)) as unknown[];

  const run = async () => {
    const results: unknown[] = [];
    for (const query of queries) results.push(await query);
    return results;
  };
  const previous = queues.get(db) ?? Promise.resolve();
  const next = previous.then(run, run);
  queues.set(
    db,
    next.catch(() => undefined),
  );
  return next;
}
