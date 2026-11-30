import { getDb } from '@/db/client';
import { HttpStatus } from '@/shared/api/http/http-status';
import { readJsonBody } from '@/shared/api/http/read-json-body';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { addParticipant } from '@/shared/api/services/admin-participants.service';
import { buildParticipantSchema } from '@/shared/api/validation/group-schemas';

interface Context {
  params: Promise<{ token: string }>;
}

export const POST = withErrorHandling(async (request: Request, { params }: Context) => {
  const { token } = await params;
  const { name } = buildParticipantSchema().parse(await readJsonBody(request));
  return jsonData(await addParticipant(getDb(), token, name), HttpStatus.CREATED);
});
