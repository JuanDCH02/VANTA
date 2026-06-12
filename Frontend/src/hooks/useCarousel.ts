// Lógica de carrusel auto-rotativo con pausa.
// Avanza cada `interval` ms; se pausa al hacer hover o con movimiento reducido.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface UseCarouselOptions {
  length: number;
  interval?: number;
  paused?: boolean;
}

export function useCarousel({
  length,
  interval = 5000,
  paused = false,
}: UseCarouselOptions) {
  const [index, setIndex] = useState(0);
  /** Dirección del último cambio: 1 adelante, -1 atrás (para las animaciones). */
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goTo = useCallback(
    (next: number) => {
      setDirection(next > index || (index === length - 1 && next === 0) ? 1 : -1);
      setIndex((next + length) % length);
    },
    [index, length],
  );

  const next = useCallback(() => {
    setDirection(1);
    setIndex((i) => (i + 1) % length);
  }, [length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setIndex((i) => (i - 1 + length) % length);
  }, [length]);

  useEffect(() => {
    if (paused || reduceMotion || length <= 1) return;
    timer.current = setTimeout(next, interval);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [index, paused, reduceMotion, length, interval, next]);

  return { index, direction, goTo, next, prev };
}
