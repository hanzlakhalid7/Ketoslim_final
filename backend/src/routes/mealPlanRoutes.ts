import express from 'express';
import { getMealPlan, createMealPlan, getMealPlanHistory } from '../controllers/mealPlanController';
import authMiddleware from '../middlewares/authMiddleware';

const router = express.Router();

router.get('/get', authMiddleware, getMealPlan);
router.get('/history', authMiddleware, getMealPlanHistory);
router.post('/save', authMiddleware, createMealPlan);

export default router;
