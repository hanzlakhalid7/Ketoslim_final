import { Request, Response, NextFunction } from 'express';
import MealPlan from '../models/MealPlan';

export const getMealPlan = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    try {
        const mealPlan = await MealPlan.findOne({ userId }).sort({ createdAt: -1 });

        if (!mealPlan) {
            return res.status(404).json({ message: 'No meal plan found. Please subscribe first.' }); // 404 implies strictly not found
        }

        return res.status(200).json({ mealPlan: mealPlan.items });
    } catch (error) {
        return next(error);
    }
}

export const createMealPlan = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    const { items, stats } = req.body;

    try {
        const newMealPlan = new MealPlan({
            userId,
            items,
            stats
        });
        await newMealPlan.save();
        return res.status(201).json({ message: 'Meal plan saved successfully', mealPlan: newMealPlan });
    } catch (error) {
        return next(error);
    }
}

export const getMealPlanHistory = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    console.log(`Fetching history for user: ${userId}`);
    try {
        const plans = await MealPlan.find({ userId }).sort({ createdAt: -1 });
        console.log(`Found ${plans.length} plans for ${userId}`);
        return res.status(200).json({ plans });
    } catch (error) {
        console.error("Error fetching history:", error);
        return next(error);
    }
}
