// Parallax basado en la posición del mouse dentro de un contenedor.
// Devuelve valores de Motion (con spring) para distintas capas de profundidad.
// Respeta prefers-reduced-motion devolviendo valores estáticos.
import { useCallback, type MouseEvent } from 'react';
import {
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'motion/react';

interface ParallaxLayer {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

interface UseParallaxResult {
  /** Handler a colocar en onMouseMove del contenedor. */
  onMouseMove: (e: MouseEvent<HTMLElement>) => void;
  /** Handler para resetear al salir. */
  onMouseLeave: () => void;
  /** Capa de primer plano (zapatilla) — mayor desplazamiento. */
  foreground: ParallaxLayer;
  /** Capa de fondo (texto) — menor desplazamiento, da profundidad. */
  background: ParallaxLayer;
}

export function useParallax(strength = 24): UseParallaxResult {
  const reduceMotion = useReducedMotion();

  // Posición normalizada del mouse: -0.5 .. 0.5 desde el centro.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const spring = { stiffness: 120, damping: 20, mass: 0.4 };
  const sx = useSpring(mx, spring);
  const sy = useSpring(my, spring);

  const fgX = useTransform(sx, (v) => v * strength);
  const fgY = useTransform(sy, (v) => v * strength);
  const bgX = useTransform(sx, (v) => v * strength * 0.35);
  const bgY = useTransform(sy, (v) => v * strength * 0.35);

  const onMouseMove = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      if (reduceMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      mx.set((e.clientX - rect.left) / rect.width - 0.5);
      my.set((e.clientY - rect.top) / rect.height - 0.5);
    },
    [mx, my, reduceMotion],
  );

  const onMouseLeave = useCallback(() => {
    mx.set(0);
    my.set(0);
  }, [mx, my]);

  return {
    onMouseMove,
    onMouseLeave,
    foreground: { x: fgX, y: fgY },
    background: { x: bgX, y: bgY },
  };
}
