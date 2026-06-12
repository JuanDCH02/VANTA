// Hero principal: carrusel de zapatillas con parallax, nombre gigante de
// fondo y overlay de compra al hover. Auto-rota cada 5s (pausado en hover
// y con movimiento reducido).
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HeroSlide } from './HeroSlide';
import { HeroOverlay } from './HeroOverlay';
import { heroSlides } from '@/data/heroSlides';
import { useCarousel } from '@/hooks/useCarousel';
import { useParallax } from '@/hooks/useParallax';
import { accentHex } from '@/helpers/accent';
import { cn } from '@/helpers';

export function Hero() {
  const [hovered, setHovered] = useState(false);
  // En dispositivos sin hover (táctiles) el overlay se muestra siempre.
  const coarsePointer = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none)').matches,
    [],
  );

  const { index, direction, goTo } = useCarousel({
    length: heroSlides.length,
    interval: 5000,
    paused: hovered,
  });
  const parallax = useParallax(28);

  const slide = heroSlides[index];
  const accent = accentHex(slide.accent);
  const overlayVisible = hovered || coarsePointer;

  return (
    <section
      aria-label="Destacados"
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-base"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        parallax.onMouseLeave();
      }}
      onMouseMove={parallax.onMouseMove}
    >
      {/* Glow radial del acento, detrás de todo */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={slide.id}
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 45%, ${accent}40, transparent 55%)`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        />
      </AnimatePresence>

      {/* Viñeta inferior para asentar el overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-1/3 bg-gradient-to-t from-base to-transparent" />

      {/* Escenario del carrusel */}
      <div className="relative flex h-[60vh] w-full max-w-6xl items-center justify-center">
        <AnimatePresence mode="popLayout" custom={direction}>
          <motion.div
            key={slide.id}
            className="absolute inset-0 flex items-center justify-center"
          >
            <HeroSlide
              slide={slide}
              direction={direction}
              foreground={parallax.foreground}
              background={parallax.background}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Overlay de compra (talles a la izquierda, precio + CTA abajo) */}
      <div className="pointer-events-none absolute inset-0 z-30">
        <HeroOverlay slide={slide} visible={overlayVisible} />
      </div>

      {/* Indicadores del carrusel */}
      <div className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 gap-2.5">
        {heroSlides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Ver ${s.model}`}
            aria-current={i === index}
            onClick={() => goTo(i)}
            className={cn(
              'h-2.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60',
              i === index ? 'w-8' : 'w-2.5 bg-white/30 hover:bg-white/50',
            )}
            style={i === index ? { backgroundColor: accent } : undefined}
          />
        ))}
      </div>
    </section>
  );
}
