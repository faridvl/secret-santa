import { getDb } from '@/db/client';
import { readClaimToken } from '@/shared/api/http/claim-cookie';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { getPublicGroup } from '@/shared/api/services/groups.service';

interface Context {
  params: Promise<{ slug: string }>;
}

export const GET = withErrorHandling(async (request: Request, { params }: Context) => {
  const { slug } = await params;
  return jsonData(await getPublicGroup(getDb(), slug, readClaimToken(request, slug)));
});
