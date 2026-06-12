import type { Request, Response } from 'express';
import mongoose, { type SortOrder } from 'mongoose';
import Product from '../models/product.models.js';

// Filtro de Mongo construido dinámicamente a partir de los query params.
type ProductFilter = Record<string, unknown>;

// Campos que el panel admin puede editar. Excluye métricas (salesCount,
// viewsCount, rating) y el slug, que se generan/actualizan internamente.
const EDITABLE_FIELDS = [
  'name',
  'brand',
  'model',
  'description',
  'category',
  'type',
  'price',
  'discount',
  'images',
  'colors',
  'variants',
  'featured',
  'isActive',
] as const;

// Ordenamientos disponibles para el listado público. "nuevos" es el default.
const SORT_OPTIONS: Record<string, Record<string, SortOrder>> = {
  nuevos: { createdAt: -1 },
  precioAsc: { price: 1 },
  precioDesc: { price: -1 },
  vendidos: { salesCount: -1 },
  vistos: { viewsCount: -1 }, // más visitados (sección de destacados de la Home)
};

// Deja en el objeto sólo las claves permitidas que vengan en el body.
const pickEditable = (body: Record<string, unknown>) => {
  const data: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
};

// Traduce errores de Mongoose a respuestas HTTP coherentes.
const handleError = (res: Response, error: unknown) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Valor inválido para ${error.path}` });
  }
  // Clave duplicada (slug o name únicos)
  if (typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000) {
    const key = Object.keys((error as { keyValue?: object }).keyValue ?? {})[0] ?? 'campo';
    return res.status(409).json({ message: `Ya existe un producto con ese ${key}` });
  }
  const message = error instanceof Error ? error.message : String(error);
  return res.status(500).json({ message: 'Error del servidor', error: message });
};

// GET /products
// Listado público con filtros (talle, precio), búsqueda, orden y paginación.
// Query params: talle, precioMin, precioMax, categoria, marca, tipo, destacados,
// q (búsqueda por texto), orden (nuevos|precioAsc|precioDesc|vendidos|vistos),
// pagina, limite.
export const listProducts = async (req: Request, res: Response) => {
  try {
    const {
      talle,
      precioMin,
      precioMax,
      categoria,
      marca,
      tipo,
      destacados,
      q,
      orden,
    } = req.query;

    const filter: ProductFilter = { isActive: true };

    if (talle) filter['variants.size'] = talle;
    if (tipo) filter.type = tipo;
    if (destacados === 'true') filter.featured = true;
    // marca: coincidencia exacta sin distinguir mayúsculas
    if (marca) filter.brand = new RegExp(`^${escapeRegex(String(marca))}$`, 'i');

    if (categoria) {
      if (!mongoose.isValidObjectId(categoria)) {
        return res.status(400).json({ message: 'categoria inválida' });
      }
      filter.category = categoria;
    }

    // Rango de precio
    if (precioMin || precioMax) {
      const price: { $gte?: number; $lte?: number } = {};
      if (precioMin) price.$gte = Number(precioMin);
      if (precioMax) price.$lte = Number(precioMax);
      filter.price = price;
    }

    // Búsqueda por texto sobre el índice name/brand/model
    if (q) filter.$text = { $search: String(q) };

    const sort = SORT_OPTIONS[String(orden)] ?? SORT_OPTIONS.nuevos;

    // Paginación: límite máximo de 100 para proteger la base
    const page = Math.max(1, Number(req.query.pagina) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limite) || 20));
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.json({
      data: products,
      pagination: {
        total,
        pagina: page,
        limite: limit,
        paginas: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /products/:idOrSlug
// Devuelve un único producto buscándolo por _id o por slug, e incrementa
// viewsCount para las métricas del dashboard.
export const getProduct = async (req: Request, res: Response) => {
  try {
    const { idOrSlug } = req.params;
    const query: ProductFilter = mongoose.isValidObjectId(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug };

    const product = await Product.findOneAndUpdate(
      { ...query, isActive: true },
      { $inc: { viewsCount: 1 } },
      { new: true },
    ).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json(product);
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /products
// Crea un producto. El slug se genera solo en el hook pre('validate').
export const createProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.create(pickEditable(req.body));
    return res.status(201).json(product);
  } catch (error) {
    return handleError(res, error);
  }
};

// PUT /products/:id
// Actualización completa del producto desde el panel admin.
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      pickEditable(req.body),
      { new: true, runValidators: true },
    ).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json(product);
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /products/:id
// Cambios mínimos y rápidos desde el panel admin (ej: precio, descuento,
// featured, isActive, stock de una variante). Sólo toca los campos enviados.
export const patchProduct = async (req: Request, res: Response) => {
  try {
    const updates = pickEditable(req.body);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No se enviaron campos editables' });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json(product);
  } catch (error) {
    return handleError(res, error);
  }
};

// Escapa caracteres especiales para usar un texto del usuario en un RegExp.
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
