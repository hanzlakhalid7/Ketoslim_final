import mongoose, { Schema, Document } from 'mongoose';

export interface IFormSubmission extends Document {
    userId: string;
    gender: string;
    fatScale: number;
    height: number;
    weight: number;
    age: number;
    bmi: number;
    calorie: number;
    water: number;
    weightLoss: number;
    days: number;
    image: string;
    createdAt: Date;
}

const formSubmissionSchema = new Schema<IFormSubmission>(
    {
        userId: { type: String, required: true },
        gender: { type: String, required: true },
        fatScale: { type: Number, required: true },
        height: { type: Number, required: true },
        weight: { type: Number, required: true },
        age: { type: Number, required: true },
        bmi: { type: Number, required: true },
        calorie: { type: Number, required: true },
        water: { type: Number, required: true },
        weightLoss: { type: Number, required: true },
        days: { type: Number, required: true },
        image: { type: String, required: true },
    },
    { timestamps: true }
);
export default mongoose.model<IFormSubmission>('FormSubmission', formSubmissionSchema);