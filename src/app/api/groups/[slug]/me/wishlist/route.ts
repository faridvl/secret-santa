import { getDb } from '@/db/client';
import { readClaimToken } from '@/shared/api/http/claim-cookie';
import { readJsonBody } from '@/shared/api/http/read-json-body';
import { jsonData, withErrorHandling } from '@/shared/api/http/route-handler';
import { updateMyWishlist } from '@/shared/api/services/claims.service';
import { buildWishlistSchema } from '@/shared/api/validation/group-schemas';

interface Context {
  params: Promise<{ slug: string }>;
}

export const PUT = withErrorHandling(async (request: Request, { params }: Context) => {
  const { slug } = await params;
  const { wishlist } = buildWishlistSchema().parse(await readJsonBody(request));
  return jsonData(await updateMyWishlist(getDb(), slug, readClaimToken(request, slug), wishlist));
});
