import { getDb } from '@/db/client';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { undoDrawGroup } from '@/shared/api/services/groups.service';

interface Context {
  params: Promise<{ token: string }>;
}

export const POST = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { token } = await params;
  return jsonData(await undoDrawGroup(getDb(), token));
});
