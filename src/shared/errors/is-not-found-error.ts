import { ApiError } from '@/shared/api/api-service-client';
import { HttpStatus } from '@/shared/api/http/http-status';

export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.status === HttpStatus.NOT_FOUND;
}
