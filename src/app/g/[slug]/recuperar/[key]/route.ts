import { getDb } from '@/db/client';
import { buildClaimCookie } from '@/shared/api/http/claim-cookie';
import { isRecoveryKeyValid } from '@/shared/api/services/recovery.service';

const REDIRECT_STATUS = 303;

interface Context {
  params: Promise<{ slug: string; key: string }>;
}

/** No escribe en la base: canjear la llave solo pone la cookie y manda al grupo. */
export async function GET(_request: Request, { params }: Context) {
  const { slug, key } = await params;
  const headers = new Headers({ Location: `/g/${encodeURIComponent(slug)}` });
  if (await isRecoveryKeyValid(getDb(), slug, key)) {
    headers.append('Set-Cookie', buildClaimCookie(slug, key));
  }
  return new Response(null, { status: REDIRECT_STATUS, headers });
}
