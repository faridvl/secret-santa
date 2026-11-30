import { migrate } from 'drizzle-orm/neon-http/migrator';
import { getDb } from '../src/db/client';

// drizzle-kit migrate usa un driver propio que no habla con el proxy HTTP local; este script
// aplica la misma carpeta drizzle/ con el cliente de la app, tanto en local como en Neon.
async function main(): Promise<void> {
  await migrate(getDb(), { migrationsFolder: './drizzle' });
  console.log('Migraciones aplicadas.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
