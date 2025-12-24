import { Router } from 'express';
import { register, login, logout, me } from '../controllers/authController';
import authMiddleware from '../middlewares/authMiddleware';
import validate from '../middlewares/validate';
import { registerSchema, loginSchema } from '../validations/index';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/logout', authMiddleware, logout);
router.get('/me', authMiddleware, me);

export default router;