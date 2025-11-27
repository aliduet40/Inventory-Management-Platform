import express from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { createOrder, myOrders, getOrder } from '../controllers/ordersController.js';
const router = express.Router();

router.post('/', authMiddleware, createOrder);
router.get('/my', authMiddleware, myOrders);
router.get('/:id', authMiddleware, getOrder);

export default router;
