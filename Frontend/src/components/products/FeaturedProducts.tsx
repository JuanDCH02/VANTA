// Sección de artículos destacados (los más visitados), bajo el hero.
// Carrusel horizontal con scroll-snap y flechas de navegación en desktop;
// en táctil se desliza de forma nativa.
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from './ProductCard';
import { IconButton } from '@/ui/buttons/IconButton';
import { ChevronLeftIcon, ChevronRightIcon } from '@/ui/icons';
import { useFeaturedProducts, FEATURED_LIMIT } from '@/hooks/useFeaturedProducts';

export function FeaturedProducts() {
  const { data, isLoading, isError } = useFeaturedProducts();
  const trackRef = useRef<HTMLUListElement>(null);

  // Desplaza el carrusel ~80% del ancho visible en la dirección indicada.
  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: track.clientWidth * 0.8 * direction, behavior: 'smooth' });
  };

  const products = data?.slice(0, FEATURED_LIMIT) ?? [];

  // Sin datos: no renderizamos la sección para no dejar un hueco vacío.
  if (!isLoading && !isError && products.length === 0) return null;

  return (
    <section
      aria-labelledby="destacados-title"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <header className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-widest text-accent-orange">
            Lo más visto
          </p>
          <h2
            id="destacados-title"
            className="font-display text-3xl uppercase tracking-tight text-white md:text-4xl"
          >
            Artículos destacados
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/productos"
            className="hidden text-sm font-medium text-zinc-300 hover:text-white sm:inline"
          >
            Ver todos
          </Link>
          {/* Flechas: sólo en desktop; en táctil el deslizamiento es nativo */}
          <div className="hidden md:flex md:gap-1">
            <IconButton
              label="Anterior"
              onClick={() => scrollByPage(-1)}
              className="bg-surface ring-1 ring-white/10"
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              label="Siguiente"
              onClick={() => scrollByPage(1)}
              className="bg-surface ring-1 ring-white/10"
            >
              <ChevronRightIcon />
            </IconButton>
          </div>
        </div>
      </header>

      {isError ? (
        <p className="text-sm text-zinc-400">
          No pudimos cargar los destacados. Probá de nuevo más tarde.
        </p>
      ) : (
        <ul
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <li
                  key={i}
                  className="w-[80%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
                  aria-hidden="true"
                >
                  <div className="aspect-square animate-pulse rounded-2xl bg-surface" />
                </li>
              ))
            : products.map((product) => (
                <li
                  key={product._id}
                  className="w-[80%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
                >
                  <ProductCard product={product} />
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}
