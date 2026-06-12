// Cliente de TanStack Query compartido por toda la app.
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 min — evita refetch agresivo
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
