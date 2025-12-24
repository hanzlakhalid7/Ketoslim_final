import FormSubmission from "../models/FormSubmission";
import { Request, Response, NextFunction } from "express";
export const create = async (req: Request, res: Response, next: NextFunction) => {
    console.log("Received request:", req.body);
    const { gender, fatScale, height, weight, age, bmi, calorie, water, weightLoss, days, image } = req.body;
    const userId = (req as any).user.email;
    try {
        const newForm = new FormSubmission({
            userId, gender, fatScale, height, weight, age, bmi, calorie, water, weightLoss, days, image
        });
        const savedForm = await newForm.save();
        res.status(201).json({ message: 'Form created successfully', form: savedForm });
    } catch (error) {
        return next(error);
    }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    console.log("Received userId:");
    console.log("Fetching forms for userId:", userId);
    try {
        const forms = await FormSubmission.find({ userId });
        if (!forms) {
            return res.status(404).json({ message: 'Forms not found' });
        }
        res.status(200).json({ message: 'Forms fetched successfully', forms });
    } catch (error) {
        return next(error);
    }
}