import { Router } from 'express';
import { resultSubmit, getById } from '../controllers/resultController';
import authMiddleware from '../middlewares/authMiddleware';
const router = Router();

router.post('/resultSubmit', authMiddleware, resultSubmit);
router.get('/getById', authMiddleware, getById);


export default router;