// Overlay de compra del hero: talles a la izquierda (columna vertical),
// precio y CTA centrados abajo. Aparece al hacer hover sobre la zapatilla
// (o siempre en pantallas táctiles).
import { AnimatePresence, motion } from 'motion/react';
import type { HeroSlide } from '@/types/hero.types';
import { accentHex } from '@/helpers/accent';
import { formatPrice, applyDiscount, cn } from '@/helpers';
import { CartIcon } from '@/ui/icons';

interface HeroOverlayProps {
  slide: HeroSlide;
  visible: boolean;
}

export function HeroOverlay({ slide, visible }: HeroOverlayProps) {
  const accent = accentHex(slide.accent);
  const finalPrice = applyDiscount(slide.price, slide.discount);
  const hasDiscount = slide.discount > 0;

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Talles — panel vertical a la izquierda */}
          <motion.div
            key="sizes"
            className="pointer-events-auto absolute left-6 top-1/2 z-30 flex -translate-y-1/2 flex-col items-start gap-3 sm:left-10"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
              Talles
            </span>
            <ul className="flex flex-col gap-2">
              {slide.sizes.map((size) => (
                <li key={size}>
                  <button
                    type="button"
                    className="grid h-10 w-12 place-items-center rounded-lg border border-white/15 bg-white/5 text-sm font-medium text-zinc-100 backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 cursor-pointer"
                  >
                    {size}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Precio + CTA — centrados abajo */}
          <motion.div
            key="buy"
            className="pointer-events-auto absolute inset-x-0 bottom-[10%] z-30 flex flex-col items-center gap-5 px-6"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div className="flex items-baseline gap-3">
              {hasDiscount && (
                <span className="text-base text-zinc-500 line-through">
                  {formatPrice(slide.price)}
                </span>
              )}
              <span className="text-3xl font-bold text-white">
                {formatPrice(finalPrice)}
              </span>
              {hasDiscount && (
                <span
                  className="rounded-md px-2 py-0.5 text-sm font-bold text-black"
                  style={{ backgroundColor: accent }}
                >
                  -{slide.discount}%
                </span>
              )}
            </div>

            <button
              type="button"
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-black',
                'transition-transform duration-200 hover:scale-[1.03] active:scale-95',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer',
              )}
              style={{ backgroundColor: accent }}
            >
              <CartIcon className="h-5 w-5" strokeWidth={2} />
              Agregar al carrito
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
