import '@tanstack/react-query';
import type { ApiError } from './api-service-client';

// Toda query y mutation falla con ApiError, sin tener que pasarlo como genérico en cada hook.
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError;
    mutationMeta: {
      /** El 401 es la respuesta esperada (un código mal escrito), no una sesión vencida. */
      isUnauthorizedExpected?: boolean;
    };
  }
}
