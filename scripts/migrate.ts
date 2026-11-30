import { migrate } from 'drizzle-orm/neon-http/migrator';
import { getDb } from '../src/db/client';
import { isPgliteUrl } from '../src/db/local-db-registry';
import { getServerEnv } from '../src/shared/config/server-env';

// drizzle-kit migrate usa un driver propio que no habla con el proxy HTTP local; este script
// aplica la misma carpeta drizzle/ con el cliente de la app, tanto en local como en Neon.
async function main(): Promise<void> {
  if (isPgliteUrl(getServerEnv().DATABASE_URL)) {
    console.log('Con pglite:// las migraciones se aplican solas al arrancar npm run dev.');
    return;
  }
  await migrate(getDb(), { migrationsFolder: './drizzle' });
  console.log('Migraciones aplicadas.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
