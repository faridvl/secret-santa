// Con DATABASE_URL=pglite://<carpeta> abre y migra la base local antes de atender requests.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const databaseUrl = process.env.DATABASE_URL ?? '';
  const { isPgliteUrl } = await import('@/db/local-db-registry');
  if (!isPgliteUrl(databaseUrl)) return;
  const { initPglite } = await import('@/db/pglite-dev');
  await initPglite(databaseUrl);
}
