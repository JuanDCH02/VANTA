import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../models/user.models.js';
import Product from '../models/product.models.js';
import { handleError } from '../helpers/http.js';

// GET /users/me/favorites
// Devuelve los productos favoritos ya poblados.
export const listFavorites = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id).populate(
      'favorites',
      'name slug brand price discount images',
    );
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user.favorites);
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /users/me/favorites/:productId
// $addToSet evita duplicados si el producto ya estaba en favoritos.
export const addFavorite = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'productId inválido' });
    }

    const exists = await Product.exists({ _id: productId, isActive: true });
    if (!exists) return res.status(404).json({ message: 'Producto no encontrado' });

    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $addToSet: { favorites: productId } },
      { new: true },
    ).populate('favorites', 'name slug brand price discount images');

    return res.json(user!.favorites);
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /users/me/favorites/:productId
export const removeFavorite = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'productId inválido' });
    }

    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $pull: { favorites: productId } },
      { new: true },
    ).populate('favorites', 'name slug brand price discount images');

    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user.favorites);
  } catch (error) {
    return handleError(res, error);
  }
};
