import { Router } from 'express';
import { create, getById } from '../controllers/formController';
import authMiddleware from '../middlewares/authMiddleware';
import validate from '../middlewares/validate';
import { formSchema } from '../validations/index';

const router = Router();

router.post('/create', validate(formSchema), authMiddleware, create);
router.get('/getById', authMiddleware, getById);

export default router;