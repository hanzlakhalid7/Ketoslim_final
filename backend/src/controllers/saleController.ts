import Product from '../models/Product';
import Order from '../models/Order';
import { Request, Response, NextFunction } from 'express';

export const newProduct = async (req: Request, res: Response, next: NextFunction) => {
    const { sku, name, price, currency, active, createdAt } = req.body;
    let newProduct: any;
    try {
        newProduct = new Product({
            sku,
            name,
            price,
            currency,
            active,
            createdAt
        });
        await newProduct.save();
        return res.status(201).json({ message: 'Product created successfully', product: newProduct });
    } catch (error) {
        return next(error as any);
    }
}

export const Products = async (req: Request, res: Response) => {
    const products = await Product.find({});
    res.status(200).json({ products });
}

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    try {
        const existingOrder = await Order.findOne({ userId: userId, status: false });
        const incomingItems: Array<any> = req.body.items || [];
        const skus = incomingItems.map(i => i.sku);
        // fetch product details for price lookup
        const products = await Product.find({ sku: { $in: skus } });
        // helper to compute total from items using product prices
        const computeTotal = (itemsList: Array<any>) => {
            let sum = 0;
            for (const it of itemsList) {
                const prod = products.find(p => p.sku === it.sku);
                const price = prod ? Number(prod.price) : Number(it.price || 0);
                const qty = Number(it.quantity || 0);
                sum += price * qty;
            }
            return sum;
        };
        if (existingOrder) {
            // append incoming items
            existingOrder.items.push(...incomingItems);
            // compute delta total only for incomingItems
            const delta = computeTotal(incomingItems);
            existingOrder.total = (existingOrder.total || 0) + delta;
            await existingOrder.save();
            return res.status(200).json({ message: 'Order updated successfully', order: existingOrder });
        } else {
            const total = computeTotal(incomingItems);
            const newOrder = new Order({
                userId: userId,
                items: incomingItems,
                status: false,
                total: total,
                currency: 'USD',
                paymentRef: ''
            });
            await newOrder.save();
            return res.status(201).json({ message: 'Order created successfully', order: newOrder });
        }
    } catch (err) {
        return next(err as any);
    }
}

export const Pay = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    const { paymentRef } = req.body;
    try {
        const order = await Order.findOne({ userId: userId, status: false });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        order.status = true;
        order.paymentRef = paymentRef;
        await order.save();

        return res.status(200).json({ message: 'Payment successful', order: order });
    } catch (err) {
        return next(err as any);
    }
}