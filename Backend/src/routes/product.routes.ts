import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  patchProduct,
} from '../controllers/product.controller.js';
import { protect, requireAdmin } from '../middlewares/middlewares.js';

const router = Router();

// Listado público con filtros (talle, precio), búsqueda y orden (masNuevos)
router.get('/', listProducts);

// Detalle de un único producto por _id o slug
router.get('/:idOrSlug', getProduct);

// --- Panel admin: requiere token válido + rol admin ---
router.post('/', protect, requireAdmin, createProduct);
router.put('/:id', protect, requireAdmin, updateProduct);
router.patch('/:id', protect, requireAdmin, patchProduct);

export default router;
