// Tipo de cada slide del carrusel del hero.
import type { ProductType } from './product.types';

/** Identificador semántico del acento de color del slide (mapeado a tokens del tema). */
export type Accent = 'orange' | 'red' | 'sand' | 'pink';

export interface HeroSlide {
  id: string;
  /** Modelo de la zapatilla — se muestra en grande de fondo. */
  model: string;
  brand: string;
  type: ProductType;
  /** Precio base en ARS. */
  price: number;
  /** Porcentaje de descuento 0-100. */
  discount: number;
  /** Talles disponibles a mostrar en el overlay. */
  sizes: string[];
  /** Color de acento del slide. */
  accent: Accent;
  /** Imagen de la zapatilla (PNG con fondo transparente). */
  image: string;
}
