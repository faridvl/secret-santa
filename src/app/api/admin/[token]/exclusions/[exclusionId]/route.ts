import { getDb } from '@/db/client';
import { HttpStatus } from '@/shared/api/http/http-status';
import { withErrorHandling } from '@/shared/api/http/route-handler';
import { removeExclusion } from '@/shared/api/services/admin-participants.service';

interface Context {
  params: Promise<{ token: string; exclusionId: string }>;
}

export const DELETE = withErrorHandling(async (_request: Request, { params }: Context) => {
  const { token, exclusionId } = await params;
  await removeExclusion(getDb(), token, exclusionId);
  return new Response(null, { status: HttpStatus.NO_CONTENT });
});
