import { getDb } from '@/db/client';
import { HttpStatus } from '@/shared/api/http/http-status';
import { withErrorHandling } from '@/shared/api/http/route-handler';
import { removeParticipant } from '@/shared/api/services/admin-participants.service';

interface Context {
  params: Promise<{ token: string; participantId: string }>;
}

export const DELETE = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { token, participantId } = await params;
  await removeParticipant(getDb(), token, participantId);
  return new Response(null, { status: HttpStatus.NO_CONTENT });
});
