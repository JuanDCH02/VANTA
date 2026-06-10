import { Router } from 'express';
import {
  listCategories,
  getTree,
  getCategory,
  createCategory,
  updateCategory,
  patchCategory,
  deleteCategory,
} from '../controllers/category.controller.js';
import { protect, requireAdmin } from '../middlewares/middlewares.js';

const router = Router();

// Público. /arbol va antes que /:idOrSlug para que no lo capture como slug.
router.get('/arbol', getTree);
router.get('/', listCategories);
router.get('/:idOrSlug', getCategory);

// --- Panel admin: requiere token válido + rol admin ---
router.post('/', protect, requireAdmin, createCategory);
router.put('/:id', protect, requireAdmin, updateCategory);
router.patch('/:id', protect, requireAdmin, patchCategory);
router.delete('/:id', protect, requireAdmin, deleteCategory);

export default router;
