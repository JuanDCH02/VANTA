import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../models/user.models.js';
import { signToken } from '../config/jwt.js';

// Traduce errores de Mongoose a respuestas HTTP coherentes.
const handleError = (res: Response, error: unknown) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
  }
  if (typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000) {
    return res.status(409).json({ message: 'El email ya está registrado' });
  }
  const message = error instanceof Error ? error.message : String(error);
  return res.status(500).json({ message: 'Error del servidor', error: message });
};

// POST /auth/register
// Alta de cuenta. El rol siempre es 'customer': nadie se autoasigna 'admin'.
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    const user = await User.create({ name, email, password, role: 'customer' });
    const token = signToken({ id: user.id, role: user.role });

    // toJSON quita el hash de password de la respuesta
    return res.status(201).json({ token, user });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /auth/login
// Valida credenciales y devuelve un JWT. Registra lastLoginAt.
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email y contraseña son requeridos' });
    }

    // password tiene select:false, hay que pedirlo explícitamente
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');

    // Mismo mensaje para email inexistente o password incorrecta (no filtra info)
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'La cuenta está desactivada' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken({ id: user.id, role: user.role });
    return res.json({ token, user });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /auth/me
// Perfil del usuario autenticado (requiere middleware protect).
export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    return res.json(user);
  } catch (error) {
    return handleError(res, error);
  }
};
