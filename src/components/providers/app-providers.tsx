'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ApiError } from '@/shared/api/api-service-client';
import { API_CONFIG } from '@/shared/api/config';
import { HttpStatus } from '@/shared/api/http/http-status';
import '@/shared/i18n/i18n';
import '@/shared/validation/zod-locale';

const MAX_QUERY_RETRIES = 2;

/** Un 404 o un 401 no mejoran al repetirlos: solo se reintentan las fallas del servidor o de red. */
function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (failureCount >= MAX_QUERY_RETRIES) return false;
  return !(error instanceof ApiError) || error.status >= HttpStatus.INTERNAL_SERVER_ERROR;
}

interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  // En el estado y no a nivel de módulo: en el servidor un cliente compartido mezclaría datos entre requests.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: API_CONFIG.QUERY_STALE_TIME_MS,
            refetchOnWindowFocus: false,
            retry: shouldRetryQuery,
          },
          // Sin red, el modo "online" pausa la mutación en silencio y el botón queda cargando: mejor que falle y avise.
          mutations: { networkMode: 'always' },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
};
