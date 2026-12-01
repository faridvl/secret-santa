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
  /** Otra persona ya reclamó ese nombre. */
  NAME_ALREADY_CLAIMED = 'NAME_ALREADY_CLAIMED',
  /** Este dispositivo ya tiene un nombre reclamado en el grupo. */
  DEVICE_ALREADY_CLAIMED = 'DEVICE_ALREADY_CLAIMED',
  /** El grupo ya se sorteó: participantes y exclusiones no se tocan. */
  GROUP_ALREADY_DRAWN = 'GROUP_ALREADY_DRAWN',
  /** Los participantes cambiaron mientras se calculaba el sorteo. */
  DRAW_CONFLICT = 'DRAW_CONFLICT',
  GROUP_NOT_DRAWN = 'GROUP_NOT_DRAWN',
  DUPLICATE_NAME = 'DUPLICATE_NAME',
  DUPLICATE_EXCLUSION = 'DUPLICATE_EXCLUSION',
  /** El grupo llegó al máximo de participantes o de exclusiones. */
  GROUP_LIMIT_REACHED = 'GROUP_LIMIT_REACHED',
  /** Pasó la fecha límite para editar las listas de deseos. */
  WISHLIST_DEADLINE_PASSED = 'WISHLIST_DEADLINE_PASSED',
}

export const ERROR_HTTP_STATUS: Record<ErrorCode, HttpStatus> = {
  [ErrorCode.VALIDATION]: HttpStatus.BAD_REQUEST,
  [ErrorCode.UNAUTHORIZED]: HttpStatus.UNAUTHORIZED,
  [ErrorCode.NOT_FOUND]: HttpStatus.NOT_FOUND,
  [ErrorCode.CONFLICT]: HttpStatus.CONFLICT,
  [ErrorCode.INTERNAL]: HttpStatus.INTERNAL_SERVER_ERROR,
  [ErrorCode.DRAW_MIN_PARTICIPANTS]: HttpStatus.UNPROCESSABLE,
  [ErrorCode.DRAW_IMPOSSIBLE]: HttpStatus.UNPROCESSABLE,
  [ErrorCode.NAME_ALREADY_CLAIMED]: HttpStatus.CONFLICT,
  [ErrorCode.DEVICE_ALREADY_CLAIMED]: HttpStatus.CONFLICT,
  [ErrorCode.GROUP_ALREADY_DRAWN]: HttpStatus.CONFLICT,
  [ErrorCode.DRAW_CONFLICT]: HttpStatus.CONFLICT,
  [ErrorCode.GROUP_NOT_DRAWN]: HttpStatus.CONFLICT,
  [ErrorCode.DUPLICATE_NAME]: HttpStatus.CONFLICT,
  [ErrorCode.DUPLICATE_EXCLUSION]: HttpStatus.CONFLICT,
  [ErrorCode.GROUP_LIMIT_REACHED]: HttpStatus.CONFLICT,
  [ErrorCode.WISHLIST_DEADLINE_PASSED]: HttpStatus.CONFLICT,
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
