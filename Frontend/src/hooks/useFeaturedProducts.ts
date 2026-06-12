// Trae los artículos destacados de la Home: los más visitados (orden=vistos),
// con un tope de 8. Usa TanStack Query para cachear y deduplicar la petición.
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Product } from '@/types/product.types';

/** Tope de artículos en la sección de destacados. */
export const FEATURED_LIMIT = 8;

// El listado del backend responde { data, pagination }.
interface ProductListResponse {
  data: Product[];
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products', 'destacados'],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<ProductListResponse>('/products', {
        params: { orden: 'vistos', limite: FEATURED_LIMIT },
        signal,
      });
      return data.data;
    },
  });
}
