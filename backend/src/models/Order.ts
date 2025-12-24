import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document{
    userId: string;
    items: Array<{sku:string, quantity:number}>;
    status:boolean;
    total:number;
    currency:string;
    paymentRef:string;
}

const orderSchema = new Schema<IOrder>(
    {
        userId: { type: String, required: true },
        items: [
            {
                sku: { type: String, required: true },    
                quantity: { type: Number, required: true }
            }
        ],
        status: { type: Boolean, required: true, default: false },
        total: { type: Number, required: true, default: 0 },
        currency: { type: String, required: true, default: 'USD' },
        paymentRef: { type: String, required: false, default: '' }
    },
    {
        timestamps: true
    }
)
export default mongoose.model<IOrder>('Order', orderSchema);