import { getDb } from '@/db/client';
import { HttpStatus } from '@/shared/api/http/http-status';
import { readJsonBody } from '@/shared/api/http/read-json-body';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { createGroup } from '@/shared/api/services/groups.service';
import { buildCreateGroupSchema } from '@/shared/api/validation/group-schemas';

export const POST = withErrorHandling(async (request: Request) => {
  const payload = buildCreateGroupSchema().parse(await readJsonBody(request));
  return jsonData(await createGroup(getDb(), payload), HttpStatus.CREATED);
});
