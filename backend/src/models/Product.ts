import mongoose, {Schema,Document} from "mongoose";

export interface IProduct extends Document{
    sku:string;
    name:string;
    price:number; 
    currency:string;
    active:boolean;
    createdAt: Date;

}

const productSchema = new Schema<IProduct>(
    {
        sku: { type: String, required: true, unique: true },    
        name: { type: String, required: true },
        price: { type: Number, required: true },
        currency: { type: String, required: true },
        active: { type: Boolean, default: true }
    },
    {
        timestamps: true
    }
)

export default mongoose.model<IProduct>('Product', productSchema);