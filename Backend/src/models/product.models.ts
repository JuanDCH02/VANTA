import { Schema, model, type Types } from 'mongoose';
import { slugify } from '../helpers/index.js';

export const PRODUCT_TYPES = ['clothing', 'footwear', 'accessory'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export interface IVariant {
  size: string;
  stock: number;
}

export interface IProduct {
  name: string;
  slug: string;
  brand: string;
  model?: string;
  description?: string;
  category: Types.ObjectId;
  type: ProductType;
  price: number;
  discount: number;
  images: string[];
  colors: string[];
  variants: IVariant[];
  salesCount: number;
  viewsCount: number;
  rating: { average: number; count: number };
  featured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<IVariant>(
  {
    // "S".."XXL" para ropa, "38".."45" para calzado, "unique" para accesorios
    size: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },
    brand: { type: String, required: true, trim: true, index: true },
    model: { type: String, trim: true },
    description: { type: String, trim: true },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    type: { type: String, enum: PRODUCT_TYPES, required: true },
    price: { type: Number, required: true, min: 0 },
    // porcentaje 0-100; el precio final se calcula en el frontend/controller
    discount: { type: Number, min: 0, max: 100, default: 0 },
    images: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    variants: { type: [variantSchema], default: [] },
    // métricas para el dashboard admin
    salesCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
    rating: {
      average: { type: Number, min: 0, max: 5, default: 0 },
      count: { type: Number, default: 0 },
    },
    featured: { type: Boolean, default: false },
    // soft-delete: las órdenes históricas siguen referenciando el producto
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// buscador por texto en nombre, marca y modelo
productSchema.index({ name: 'text', brand: 'text', model: 'text' });

productSchema.pre('validate', function () {
  if (!this.slug && this.name) {
    this.slug = slugify(`${this.brand} ${this.name}`);
  }
});

const Product = model<IProduct>('Product', productSchema);

export default Product;
