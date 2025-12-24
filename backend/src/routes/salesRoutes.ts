import { Router } from 'express';
const router = Router();
import { newProduct, Products, createOrder, Pay } from '../controllers/saleController';
import adminOnlyMiddleware from '../middlewares/adminOnlyMiddleware';
import authMiddleware from '../middlewares/authMiddleware';
import validate from '../middlewares/validate';
import { productSchema, createOrderSchema, paySchema } from '../validations/index';

router.post('/newProduct', validate(productSchema), authMiddleware, adminOnlyMiddleware, newProduct);
router.get('/products', authMiddleware, Products);
router.post('/createOrder', validate(createOrderSchema), authMiddleware, createOrder);
router.post('/pay', validate(paySchema), authMiddleware, Pay);

export default router;