import { getDb } from '@/db/client';
import { readJsonBody } from '@/shared/api/http/read-json-body';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { updateWishlistDeadline } from '@/shared/api/services/groups.service';
import { buildWishlistDeadlineSchema } from '@/shared/api/validation/group-schemas';

interface Context {
  params: Promise<{ token: string }>;
}

export const PUT = withErrorHandling(async (request: Request, { params }: Context) => {
  const { token } = await params;
  const payload = buildWishlistDeadlineSchema().parse(await readJsonBody(request));
  return jsonData(await updateWishlistDeadline(getDb(), token, payload));
});
