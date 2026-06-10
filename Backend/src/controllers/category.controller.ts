import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Category from '../models/category.models.js';
import { handleError } from '../helpers/http.js';

// Campos editables desde el panel admin. El slug se genera solo y se mantiene
// estable (no se regenera al cambiar el nombre, para no romper URLs).
const EDITABLE_FIELDS = ['name', 'description', 'image', 'parent', 'isActive'] as const;

const pickEditable = (body: Record<string, unknown>) => {
  const data: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
};

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Valida que un parent sea asignable, respetando el límite de un nivel de
// anidación. Devuelve un mensaje de error o null si es válido.
// - null => raíz (siempre permitido)
// - el padre debe existir, estar activo y ser raíz (no una subcategoría)
// - una categoría no puede ser su propio padre
// - una categoría que ya tiene hijas no puede convertirse en subcategoría
const parentError = async (parent: unknown, selfId?: string): Promise<string | null> => {
  if (parent === null) return null;
  if (!mongoose.isValidObjectId(parent)) return 'parent inválido';
  if (selfId && String(parent) === String(selfId)) {
    return 'Una categoría no puede ser su propia padre';
  }

  const parentDoc = await Category.findById(parent as string);
  if (!parentDoc || !parentDoc.isActive) return 'La categoría padre no existe';
  if (parentDoc.parent !== null) {
    return 'Sólo se permite un nivel de anidación: la categoría padre ya es una subcategoría';
  }

  if (selfId) {
    const hasChildren = await Category.exists({ parent: selfId, isActive: true });
    if (hasChildren) {
      return 'Esta categoría tiene subcategorías; no puede convertirse en subcategoría';
    }
  }
  return null;
};

// GET /categories
// Listado plano de categorías activas. Filtros: parent (id | "null" para
// raíces), q (búsqueda por nombre), incluirInactivas (admin).
export const listCategories = async (req: Request, res: Response) => {
  try {
    const { parent, q, incluirInactivas } = req.query;
    const filter: Record<string, unknown> = {};

    if (incluirInactivas !== 'true') filter.isActive = true;

    if (parent === 'null' || parent === 'root') {
      filter.parent = null;
    } else if (parent) {
      if (!mongoose.isValidObjectId(parent)) {
        return res.status(400).json({ message: 'parent inválido' });
      }
      filter.parent = parent;
    }

    if (q) filter.name = new RegExp(escapeRegex(String(q)), 'i');

    const categories = await Category.find(filter).sort({ name: 1 });
    return res.json(categories);
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /categories/arbol
// Devuelve las categorías raíz con sus subcategorías anidadas.
export const getTree = async (_req: Request, res: Response) => {
  try {
    const all = await Category.find({ isActive: true }).sort({ name: 1 });
    const roots = all.filter((c) => c.parent === null);
    const childrenByParent = new Map<string, typeof all>();

    for (const cat of all) {
      if (cat.parent === null) continue;
      const key = String(cat.parent);
      if (!childrenByParent.has(key)) childrenByParent.set(key, []);
      childrenByParent.get(key)!.push(cat);
    }

    const tree = roots.map((root) => ({
      ...root.toObject(),
      subcategorias: childrenByParent.get(String(root._id)) ?? [],
    }));

    return res.json(tree);
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /categories/:idOrSlug
// Categoría única (por _id o slug) con sus subcategorías activas.
export const getCategory = async (req: Request, res: Response) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.isValidObjectId(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug };

    const category = await Category.findOne({ ...query, isActive: true });
    if (!category) return res.status(404).json({ message: 'Categoría no encontrada' });

    const subcategorias = await Category.find({
      parent: category._id,
      isActive: true,
    }).sort({ name: 1 });

    return res.json({ ...category.toObject(), subcategorias });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /categories
export const createCategory = async (req: Request, res: Response) => {
  try {
    const data = pickEditable(req.body);

    if ('parent' in data) {
      const err = await parentError(data.parent);
      if (err) return res.status(400).json({ message: err });
    }

    const category = await Category.create(data);
    return res.status(201).json(category);
  } catch (error) {
    return handleError(res, error);
  }
};

// Lógica compartida por PUT y PATCH.
const applyUpdate = async (req: Request, res: Response, requireNonEmpty: boolean) => {
  const updates = pickEditable(req.body);

  if (requireNonEmpty && Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No se enviaron campos editables' });
  }

  if ('parent' in updates) {
    const err = await parentError(updates.parent, String(req.params.id));
    if (err) return res.status(400).json({ message: err });
  }

  const category = await Category.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!category) return res.status(404).json({ message: 'Categoría no encontrada' });
  return res.json(category);
};

// PUT /categories/:id — actualización completa
export const updateCategory = async (req: Request, res: Response) => {
  try {
    return await applyUpdate(req, res, false);
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /categories/:id — cambios mínimos
export const patchCategory = async (req: Request, res: Response) => {
  try {
    return await applyUpdate(req, res, true);
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /categories/:id
// Soft-delete en cascada: desactiva la categoría y sus subcategorías. Los
// productos siguen referenciando la categoría por id (no se rompen).
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!category) return res.status(404).json({ message: 'Categoría no encontrada' });

    const children = await Category.updateMany(
      { parent: category._id },
      { isActive: false },
    );

    return res.json({
      message: 'Categoría desactivada',
      subcategoriasAfectadas: children.modifiedCount,
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
