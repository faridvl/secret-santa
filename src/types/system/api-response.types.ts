import type { ErrorCode } from '@/shared/errors/app-error';

export interface ApiSuccessBody<T> {
  data: T;
}

export interface ApiErrorBody {
  message: string;
  code: ErrorCode;
}
