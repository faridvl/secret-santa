import { ZodError } from 'zod';
import '@/shared/validation/zod-locale';
import { AppError, ErrorCode, ERROR_HTTP_STATUS } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';
import type { ApiErrorBody, ApiSuccessBody } from '@/types/system/api-response.types';
import { HttpStatus } from './http-status';

export function jsonData<T>(data: T, status: HttpStatus = HttpStatus.OK): Response {
  const body: ApiSuccessBody<T> = { data };
  return Response.json(body, { status });
}

function jsonError(code: ErrorCode, message: string): Response {
  const body: ApiErrorBody = { message, code };
  return Response.json(body, { status: ERROR_HTTP_STATUS[code] });
}

function toErrorResponse(error: unknown): Response {
  if (error instanceof AppError) return jsonError(error.code, error.message);

  const t = getT();
  if (error instanceof ZodError) {
    return jsonError(
      ErrorCode.VALIDATION,
      error.issues[0]?.message ?? t(TEXT.GENERAL.ERRORS.UNEXPECTED),
    );
  }

  console.error('[route-handler]', error);
  return jsonError(ErrorCode.INTERNAL, t(TEXT.GENERAL.ERRORS.UNEXPECTED));
}

/**
 * Envuelve un route handler: traduce AppError y ZodError al contrato `{ message, code }`.
 * El 405 lo da Next solo, para cada método que el archivo no exporta.
 */
export function withErrorHandling<TContext>(
  handler: (request: Request, context: TContext) => Promise<Response>,
) {
  return async (request: Request, context: TContext): Promise<Response> => {
    try {
      return await handler(request, context);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}
