// Mapea el acento semántico de un slide a su valor de color.
// Se usa para estilos dinámicos (glow, texto gigante, CTA) vía variables CSS,
// evitando clases dinámicas que el purgador de Tailwind no detectaría.
import type { Accent } from '@/types/hero.types';

export const ACCENT_HEX: Record<Accent, string> = {
  orange: '#ff6b35',
  red: '#e63946',
  sand: '#d9b99b',
  pink: '#ff2d78',
};

export function accentHex(accent: Accent): string {
  return ACCENT_HEX[accent];
}
