import { getDb } from '@/db/client';
import { HttpStatus } from '@/shared/api/http/http-status';
import { readJsonBody } from '@/shared/api/http/read-json-body';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { addParticipantsBulk } from '@/shared/api/services/admin-participants.service';
import { buildBulkParticipantsSchema } from '@/shared/api/validation/group-schemas';

interface Context {
  params: Promise<{ token: string }>;
}

export const POST = withErrorHandling(async (request: Request, { params }: Context) => {
  const { token } = await params;
  const { names } = buildBulkParticipantsSchema().parse(await readJsonBody(request));
  return jsonData(await addParticipantsBulk(getDb(), token, names), HttpStatus.CREATED);
});
