import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { getServerEnv } from '@/shared/config/server-env';
import * as schema from './schema';

const LOCAL_HOSTS = ['localhost', '127.0.0.1'];
const LOCAL_PROXY_PORT = 4444;

/** El driver HTTP habla con Neon; en local hay que apuntarlo al proxy que traduce a Postgres. */
function configureLocalProxy(databaseUrl: string): void {
  const { hostname } = new URL(databaseUrl);
  if (!LOCAL_HOSTS.includes(hostname)) return;
  neonConfig.fetchEndpoint = `http://${hostname}:${LOCAL_PROXY_PORT}/sql`;
}

/**
 * Un cliente por request: neon-http no mantiene conexión, así que no hay nada que reutilizar.
 * Sin transacciones interactivas; las escrituras que deben ir juntas usan `db.batch`.
 */
export function getDb() {
  const { DATABASE_URL } = getServerEnv();
  configureLocalProxy(DATABASE_URL);
  return drizzle(neon(DATABASE_URL), { schema });
}

export type Database = ReturnType<typeof getDb>;
