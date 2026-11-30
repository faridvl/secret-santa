import { getDb } from '@/db/client';
import { readJsonBody } from '@/shared/api/http/read-json-body';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { getAdminGroup, updateAdminGroup } from '@/shared/api/services/groups.service';
import { buildUpdateGroupSchema } from '@/shared/api/validation/group-schemas';

interface Context {
  params: Promise<{ token: string }>;
}

export const GET = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { token } = await params;
  return jsonData(await getAdminGroup(getDb(), token));
});

export const PATCH = withErrorHandling(async (request: Request, { params }: Context) => {
  const { token } = await params;
  const payload = buildUpdateGroupSchema().parse(await readJsonBody(request));
  return jsonData(await updateAdminGroup(getDb(), token, payload));
});
