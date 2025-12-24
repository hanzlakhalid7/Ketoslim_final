import Joi from 'joi';

export const registerSchema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(4).required(),
    role: Joi.string().optional(),
});

export const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

export const productSchema = Joi.object({
    sku: Joi.string().required(),
    name: Joi.string().required(),
    price: Joi.number().required(),
    currency: Joi.string().required(),
    active: Joi.boolean().optional(),
    createdAt: Joi.date().optional(),
});

export const itemSchema = Joi.object({
    sku: Joi.string().required(),
    quantity: Joi.number().required(),
    price: Joi.number().optional(),
});

export const createOrderSchema = Joi.object({
    items: Joi.array().items(itemSchema).required(),
});

export const paySchema = Joi.object({
    paymentRef: Joi.string().required(),
});

export const formSchema = Joi.object({
    gender: Joi.string().required(),
    fatScale: Joi.number().required(),
    height: Joi.number().required(),
    weight: Joi.number().required(),
    age: Joi.number().required(),
    bmi: Joi.number().required(),
    calorie: Joi.number().required(),
    water: Joi.number().required(),
    weightLoss: Joi.number().required(),
    days: Joi.number().required(),
    image: Joi.string().required(),
});
