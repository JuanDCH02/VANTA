import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User, { USER_ROLES, type UserRole } from '../models/user.models.js';

type UserFilter = Record<string, unknown>;

const handleError = (res: Response, error: unknown) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Valor inválido para ${error.path}` });
  }
  const message = error instanceof Error ? error.message : String(error);
  return res.status(500).json({ message: 'Error del servidor', error: message });
};

// Escapa un texto del usuario para usarlo dentro de un RegExp.
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- Self (rol común: el usuario opera sobre su propia cuenta) ----------

// GET /users/me
export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user);
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /users/me
// El usuario sólo puede tocar datos de perfil. Nunca su rol ni isActive.
export const updateMe = async (req: Request, res: Response) => {
  try {
    const updates: Record<string, unknown> = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.avatar !== undefined) updates.avatar = req.body.avatar;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No se enviaron campos editables' });
    }

    const user = await User.findByIdAndUpdate(req.user!.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user);
  } catch (error) {
    return handleError(res, error);
  }
};

// ---------- Admin (gestión de cualquier usuario) ----------

// GET /users
// Listado con filtros (rol, activos, búsqueda por nombre/email) y paginación.
export const listUsers = async (req: Request, res: Response) => {
  try {
    const { rol, activos, q } = req.query;
    const filter: UserFilter = {};

    if (rol) filter.role = rol;
    if (activos === 'true') filter.isActive = true;
    if (activos === 'false') filter.isActive = false;
    if (q) {
      const rx = new RegExp(escapeRegex(String(q)), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const page = Math.max(1, Number(req.query.pagina) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limite) || 20));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    return res.json({
      data: users,
      pagination: { total, pagina: page, limite: limit, paginas: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /users/:id
export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user);
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /users/:id
// El admin sólo puede cambiar role e isActive. No edita datos personales ajenos.
export const updateUser = async (req: Request, res: Response) => {
  try {
    const updates: Record<string, unknown> = {};

    if (req.body.role !== undefined) {
      if (!USER_ROLES.includes(req.body.role as UserRole)) {
        return res.status(400).json({ message: 'Rol inválido' });
      }
      updates.role = req.body.role;
    }
    if (req.body.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No se enviaron campos editables' });
    }

    // Evita que un admin se quite a sí mismo el rol o se desactive por error
    if (req.params.id === req.user!.id && (updates.role === 'customer' || updates.isActive === false)) {
      return res.status(400).json({ message: 'No podés modificar tu propio acceso de admin' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user);
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /users/:id
// Soft-delete: desactiva la cuenta (isActive=false) en lugar de borrarla,
// porque las órdenes históricas siguen referenciando al usuario.
export const deactivateUser = async (req: Request, res: Response) => {
  try {
    if (req.params.id === req.user!.id) {
      return res.status(400).json({ message: 'No podés desactivar tu propia cuenta' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json({ message: 'Cuenta desactivada', user });
  } catch (error) {
    return handleError(res, error);
  }
};
