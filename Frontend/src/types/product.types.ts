// Tipos del dominio Producto — espejo de Backend/src/models/product.models.ts.
// Mantener sincronizado con el contrato del backend.

export const PRODUCT_TYPES = ['clothing', 'footwear', 'accessory'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

/** Stock por talle. Talles: "S".."XXL" (ropa), "38".."45" (calzado), "unique" (accesorios). */
export interface Variant {
  size: string;
  stock: number;
}

export interface ProductRating {
  average: number;
  count: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  model?: string;
  description?: string;
  category: string;
  type: ProductType;
  /** Precio base en ARS, sin descuento aplicado. */
  price: number;
  /** Porcentaje 0-100; el precio final se calcula en el frontend. */
  discount: number;
  images: string[];
  colors: string[];
  variants: Variant[];
  salesCount: number;
  viewsCount: number;
  rating: ProductRating;
  featured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
