import { DrizzleQueryError } from 'drizzle-orm/errors';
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

const DATABASE_ERROR_NAMES = new Set(['NeonDbError', 'DatabaseError']);
const DATABASE_ERROR_MESSAGE = 'Falló una consulta a la base de datos';

function readPostgresCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const { code, cause } = error as { code?: unknown; cause?: unknown };
  if (typeof code === 'string') return code;
  return cause === undefined ? undefined : readPostgresCode(cause);
}

/**
 * Un error de Drizzle trae la consulta con sus parámetros (quién le regala a quién): solo se
 * registra el nombre, el código y un mensaje; de la base, un mensaje fijo y el código de Postgres.
 */
export function describeErrorForLog(error: unknown): Record<string, string | undefined> {
  if (
    error instanceof DrizzleQueryError ||
    (error instanceof Error && DATABASE_ERROR_NAMES.has(error.name))
  ) {
    return { name: error.name, message: DATABASE_ERROR_MESSAGE, code: readPostgresCode(error) };
  }
  if (error instanceof Error) {
    return { name: error.name, message: error.message };
  }
  return { name: typeof error, message: 'Error no identificado' };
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

  console.error('[route-handler]', describeErrorForLog(error));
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
