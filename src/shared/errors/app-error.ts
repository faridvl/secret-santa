import { HttpStatus } from '@/shared/api/http/http-status';

/** El código decide el status HTTP; el handler nunca lo adivina leyendo el texto del mensaje. */
export enum ErrorCode {
  VALIDATION = 'VALIDATION',
  UNAUTHORIZED = 'UNAUTHORIZED',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  INTERNAL = 'INTERNAL',
  /** Hay menos participantes de los que pide el sorteo. */
  DRAW_MIN_PARTICIPANTS = 'DRAW_MIN_PARTICIPANTS',
  /** Las exclusiones no dejan ninguna asignación válida. */
  DRAW_IMPOSSIBLE = 'DRAW_IMPOSSIBLE',
}

export const ERROR_HTTP_STATUS: Record<ErrorCode, HttpStatus> = {
  [ErrorCode.VALIDATION]: HttpStatus.BAD_REQUEST,
  [ErrorCode.UNAUTHORIZED]: HttpStatus.UNAUTHORIZED,
  [ErrorCode.NOT_FOUND]: HttpStatus.NOT_FOUND,
  [ErrorCode.CONFLICT]: HttpStatus.CONFLICT,
  [ErrorCode.INTERNAL]: HttpStatus.INTERNAL_SERVER_ERROR,
  [ErrorCode.DRAW_MIN_PARTICIPANTS]: HttpStatus.UNPROCESSABLE,
  [ErrorCode.DRAW_IMPOSSIBLE]: HttpStatus.UNPROCESSABLE,
};

/** Error de negocio lanzado por services y repositories; el mensaje ya es texto visible. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
