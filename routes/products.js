import express from 'express';
import { authMiddleware, requireRole } from '../middlewares/auth.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productsController.js';
const router = express.Router();

router.get('/', listProducts); // public
router.get('/:id', getProduct); // public
router.post('/', authMiddleware, requireRole('admin'), createProduct);
router.put('/:id', authMiddleware, requireRole('admin'), updateProduct);
router.delete('/:id', authMiddleware, requireRole('admin'), deleteProduct);

export default router;
