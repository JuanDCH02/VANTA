// Visual animado de un slide: nombre del modelo en grande de fondo,
// zapatilla en primer plano (con parallax) y marca debajo del nombre.
// Las animaciones de entrada/salida las controla el AnimatePresence padre.
import { motion, type MotionValue } from 'motion/react';
import type { HeroSlide as HeroSlideType } from '@/types/hero.types';
import { accentHex } from '@/helpers/accent';

interface ParallaxLayer {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

interface HeroSlideProps {
  slide: HeroSlideType;
  direction: number;
  foreground: ParallaxLayer;
  background: ParallaxLayer;
}

export function HeroSlide({
  slide,
  direction,
  foreground,
  background,
}: HeroSlideProps) {
  const accent = accentHex(slide.accent);
  const enterX = direction >= 0 ? 80 : -80;

  return (
    <>
      {/* Nombre del modelo — gigante, detrás de la zapatilla */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-[7%] z-10 flex flex-col items-center"
        style={{ x: background.x, y: background.y }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -30 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <h1
          className="text-center font-display uppercase leading-[0.82] tracking-tight"
          style={{
            fontSize: 'clamp(3.5rem, 17vw, 16rem)',
            color: accent,
            opacity: 0.92,
          }}
        >
          {slide.model}
        </h1>
        <span className="mt-2 text-sm font-medium uppercase tracking-[0.5em] text-white sm:text-base">
          {slide.brand}
        </span>
      </motion.div>

      {/* Zapatilla en primer plano */}
      <motion.div
        className="relative z-20 flex items-center justify-center"
        style={{ x: foreground.x, y: foreground.y }}
        initial={{ opacity: 0, x: enterX, rotate: direction >= 0 ? 8 : -8 }}
        animate={{ opacity: 1, x: 0, rotate: 0 }}
        exit={{ opacity: 0, x: -enterX, rotate: direction >= 0 ? -8 : 8 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18 }}
      >
        <img
          src={slide.image}
          alt={`${slide.brand} ${slide.model}`}
          className="w-[min(78vw,720px)] select-none object-contain drop-shadow-2xl"
          draggable={false}
        />
      </motion.div>
    </>
  );
}
