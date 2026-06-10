import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User, { type ICartItem } from '../models/user.models.js';
import Product from '../models/product.models.js';
import { handleError } from '../helpers/http.js';

const CART_POPULATE = {
  path: 'cart.product',
  select: 'name slug brand price discount images variants isActive',
};

// GET /users/me/cart
export const getCart = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id).populate(CART_POPULATE);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user.cart);
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /users/me/cart
// Agrega un item validando producto, talle y stock. Si ya existe el mismo
// producto+talle, acumula la cantidad en vez de duplicar la línea.
export const addToCart = async (req: Request, res: Response) => {
  try {
    const { product: productId, size } = req.body;
    const quantity = Number(req.body.quantity) || 1;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: 'product inválido' });
    }
    if (!size) return res.status(400).json({ message: 'El talle es requerido' });
    if (quantity < 1) return res.status(400).json({ message: 'La cantidad debe ser al menos 1' });

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) return res.status(404).json({ message: 'Producto no disponible' });

    const variant = product.variants.find((v) => v.size === size);
    if (!variant) {
      return res.status(400).json({ message: `Talle "${size}" no disponible para este producto` });
    }

    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const existing = user.cart.find(
      (i) => i.product.equals(productId) && i.size === size,
    );
    // Valida stock contra la cantidad total (lo que ya hay + lo nuevo)
    const totalQty = (existing?.quantity ?? 0) + quantity;
    if (totalQty > variant.stock) {
      return res.status(409).json({ message: `Stock insuficiente (disponible: ${variant.stock})` });
    }

    if (existing) existing.quantity = totalQty;
    else user.cart.push({ product: productId, size, quantity } as ICartItem);

    await user.save();
    await user.populate(CART_POPULATE);
    return res.status(201).json(user.cart);
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /users/me/cart/:itemId
// Cambia la cantidad de una línea del carrito (re-valida stock).
export const updateCartItem = async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(404).json({ message: 'Item no encontrado en el carrito' });
    }

    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'La cantidad debe ser un entero mayor o igual a 1' });
    }

    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const item = user.cart.id(String(itemId));
    if (!item) return res.status(404).json({ message: 'Item no encontrado en el carrito' });

    const product = await Product.findById(item.product);
    const variant = product?.variants.find((v) => v.size === item.size);
    if (variant && quantity > variant.stock) {
      return res.status(409).json({ message: `Stock insuficiente (disponible: ${variant.stock})` });
    }

    item.quantity = quantity;
    await user.save();
    await user.populate(CART_POPULATE);
    return res.json(user.cart);
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /users/me/cart/:itemId
export const removeCartItem = async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(404).json({ message: 'Item no encontrado en el carrito' });
    }

    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    if (!user.cart.id(String(itemId))) {
      return res.status(404).json({ message: 'Item no encontrado en el carrito' });
    }

    user.cart.pull(String(itemId));
    await user.save();
    await user.populate(CART_POPULATE);
    return res.json(user.cart);
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /users/me/cart
// Vacía el carrito por completo.
export const clearCart = async (req: Request, res: Response) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $set: { cart: [] } },
      { new: true },
    );
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user.cart);
  } catch (error) {
    return handleError(res, error);
  }
};
