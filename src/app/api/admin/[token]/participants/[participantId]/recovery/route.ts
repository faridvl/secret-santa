import { getDb } from '@/db/client';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { createRecoveryLink } from '@/shared/api/services/recovery.service';

interface Context {
  params: Promise<{ token: string; participantId: string }>;
}

export const POST = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { token, participantId } = await params;
  return jsonData(await createRecoveryLink(getDb(), token, participantId));
});
