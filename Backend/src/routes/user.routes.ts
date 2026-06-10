import { Router } from 'express';
import {
  getMe,
  updateMe,
  listUsers,
  getUser,
  updateUser,
  deactivateUser,
} from '../controllers/user.controller.js';
import {
  listAddresses,
  addAddress,
  updateAddress,
  removeAddress,
} from '../controllers/address.controller.js';
import {
  listFavorites,
  addFavorite,
  removeFavorite,
} from '../controllers/favorite.controller.js';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from '../controllers/cart.controller.js';
import { protect, requireAdmin } from '../middlewares/middlewares.js';

const router = Router();

// Todas las rutas de /users requieren estar autenticado
router.use(protect);

// ---------- Rol común: el usuario sobre su propia cuenta ----------
router.get('/me', getMe);
router.patch('/me', updateMe);

// Direcciones de envío
router.get('/me/addresses', listAddresses);
router.post('/me/addresses', addAddress);
router.patch('/me/addresses/:addressId', updateAddress);
router.delete('/me/addresses/:addressId', removeAddress);

// Favoritos (wishlist)
router.get('/me/favorites', listFavorites);
router.post('/me/favorites/:productId', addFavorite);
router.delete('/me/favorites/:productId', removeFavorite);

// Carrito. Ojo con el orden: la ruta literal /me/cart va antes que /me/cart/:itemId
router.get('/me/cart', getCart);
router.post('/me/cart', addToCart);
router.delete('/me/cart', clearCart);
router.patch('/me/cart/:itemId', updateCartItem);
router.delete('/me/cart/:itemId', removeCartItem);

// ---------- Rol admin: gestión de cualquier usuario ----------
router.get('/', requireAdmin, listUsers);
router.get('/:id', requireAdmin, getUser);
router.patch('/:id', requireAdmin, updateUser); // cambia role / isActive
router.delete('/:id', requireAdmin, deactivateUser); // soft-delete

export default router;
