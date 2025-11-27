import express from 'express';
import { register, login, me } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/auth.js';
const router = express.Router();


router.post('/register', register); // create register routes
router.post('/login', login); // create login routes
router.get('/me', authMiddleware, me);



export default router;
