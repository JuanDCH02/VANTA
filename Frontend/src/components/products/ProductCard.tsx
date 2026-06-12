// Tarjeta de producto para carruseles y grillas. Imagen, marca, nombre,
// precio (con descuento aplicado) y CTA "Ver artículo".
import { Link } from 'react-router-dom';
import type { Product } from '@/types/product.types';
import { applyDiscount, formatPrice } from '@/helpers';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const finalPrice = applyDiscount(product.price, product.discount);
  const hasDiscount = product.discount > 0;
  const image = product.images[0];
  const href = `/productos/${product.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-surface ring-1 ring-white/5 transition-colors duration-300 hover:ring-white/15">
      <Link
        to={href}
        aria-label={`Ver ${product.brand} ${product.name}`}
        className="relative block aspect-square overflow-hidden bg-surface-elevated"
      >
        {image ? (
          <img
            src={image}
            alt={`${product.brand} ${product.name}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-600">
            <span className="font-display text-2xl uppercase">VANTA</span>
          </div>
        )}

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-accent-red px-2.5 py-1 text-xs font-semibold text-white">
            -{product.discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs uppercase tracking-wide text-zinc-400">
          {product.brand}
        </p>
        <h3 className="line-clamp-2 text-sm font-medium text-zinc-100">
          <Link to={href} className="hover:text-white">
            {product.name}
          </Link>
        </h3>

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-semibold text-white">
            {formatPrice(finalPrice)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-zinc-500 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        <Link
          to={href}
          className="mt-3 inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-base transition-colors duration-200 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
        >
          Ver artículo
        </Link>
      </div>
    </article>
  );
}
