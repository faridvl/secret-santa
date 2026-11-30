import { getDb } from '@/db/client';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { drawGroup } from '@/shared/api/services/groups.service';

/** Segundos máximos de la función en Vercel: si algo se cuelga, se corta rápido. */
export const maxDuration = 10;

interface Context {
  params: Promise<{ token: string }>;
}

export const POST = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { token } = await params;
  return jsonData(await drawGroup(getDb(), token));
});
