import mongoose, { Schema, Document } from 'mongoose';

export interface IMealPlan extends Document {
    userId: string;
    items: any[];
    stats?: any;
    createdAt: Date;
}

const mealPlanSchema = new Schema<IMealPlan>(
    {
        userId: { type: String, required: true },
        items: { type: [], required: true },
        stats: { type: Schema.Types.Mixed, required: false } // Store user input stats at that time
    },
    {
        timestamps: true
    }
);

export default mongoose.model<IMealPlan>('MealPlan', mealPlanSchema);
