import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';

/** Un cuerpo ausente o que no es JSON es un 400 del cliente, no un 500. */
export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(ErrorCode.VALIDATION, getT()(TEXT.GENERAL.VALIDATION.INVALID));
  }
}
