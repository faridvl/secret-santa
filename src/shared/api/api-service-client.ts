import { ErrorCode } from '@/shared/errors/app-error';
import type { ApiErrorBody, ApiSuccessBody } from '@/types/system/api-response.types';
import { API_CONFIG } from './config';
import { HttpStatus } from './http/http-status';

enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

/** Error de una llamada al API; `message` viene del servidor y puede estar vacío si no respondió JSON. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: ErrorCode,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return isRecord(value) && typeof value.message === 'string';
}

function isApiSuccessBody<T>(value: unknown): value is ApiSuccessBody<T> {
  return isRecord(value) && 'data' in value;
}

/** Hay respuestas sin cuerpo (204, o un 200 vacío): `response.json()` lanzaría SyntaxError. */
async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function request<T>(endpoint: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, init);
  const body = await readBody(response);

  if (!response.ok) {
    throw isApiErrorBody(body)
      ? new ApiError(body.message, response.status, body.code)
      : new ApiError('', response.status, ErrorCode.INTERNAL);
  }

  if (response.status === HttpStatus.NO_CONTENT || !isApiSuccessBody<T>(body)) {
    return null as T;
  }
  return body.data;
}

function withJson(method: HttpMethod, payload?: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  };
}

export const apiServiceClient = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: HttpMethod.GET }),
  post: <T>(endpoint: string, payload?: unknown) =>
    request<T>(endpoint, withJson(HttpMethod.POST, payload)),
  put: <T>(endpoint: string, payload?: unknown) =>
    request<T>(endpoint, withJson(HttpMethod.PUT, payload)),
  patch: <T>(endpoint: string, payload?: unknown) =>
    request<T>(endpoint, withJson(HttpMethod.PATCH, payload)),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: HttpMethod.DELETE }),
  /** Sin `Content-Type`: con FormData el navegador lo fija junto con el boundary. */
  upload: <T>(endpoint: string, formData: FormData) =>
    request<T>(endpoint, { method: HttpMethod.POST, body: formData }),
};
