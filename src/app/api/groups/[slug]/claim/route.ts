import { getDb } from '@/db/client';
import { buildClaimCookie, readClaimToken } from '@/shared/api/http/claim-cookie';
import { readJsonBody } from '@/shared/api/http/read-json-body';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { claimName } from '@/shared/api/services/claims.service';
import { buildClaimSchema } from '@/shared/api/validation/group-schemas';

interface Context {
  params: Promise<{ slug: string }>;
}

export const POST = withErrorHandling(async (request: Request, { params }: Context) => {
  const { slug } = await params;
  const { participantId } = buildClaimSchema().parse(await readJsonBody(request));
  const { participant, claimToken } = await claimName(
    getDb(),
    slug,
    participantId,
    readClaimToken(request, slug),
  );
  const response = jsonData(participant);
  response.headers.append('Set-Cookie', buildClaimCookie(slug, claimToken));
  return response;
});
