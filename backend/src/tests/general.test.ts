import request from 'supertest';
import app from '../app';
import * as db from './db';

beforeAll(async () => {
    process.env.SESSION_SECRET = 'test_secret';
    await db.connect();
});

afterEach(async () => {
    await db.clearDatabase();
});

afterAll(async () => {
    await db.closeDatabase();
});

describe('General API & Sales', () => {
    let userToken: string;
    let adminToken: string;

    const testProduct = {
        sku: 'TEST-SKU-001',
        name: 'Test Product',
        price: 100,
        currency: 'USD',
        active: true,
        createdAt: new Date()
    };

    beforeEach(async () => {
        // Create User
        await request(app).post('/Auth/register').send({
            name: 'Regular User',
            email: 'user@example.com',
            password: 'password123',
            role: 'user'
        });
        const userLogin = await request(app).post('/Auth/login').send({
            email: 'user@example.com',
            password: 'password123'
        });
        userToken = userLogin.body.token;

        // Create Admin
        await request(app).post('/Auth/register').send({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'password123',
            role: 'admin'
        });
        const adminLogin = await request(app).post('/Auth/login').send({
            email: 'admin@example.com',
            password: 'password123'
        });
        adminToken = adminLogin.body.token;
    });

    describe('GET /', () => {
        it('should return welcome message', async () => {
            const res = await request(app).get('/');
            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('message', 'Welcome to the API');
        });
    });

    describe('Sales Endpoints', () => {
        it('should prevent non-admins from creating products', async () => {
            const res = await request(app)
                .post('/Sales/newProduct')
                .set('Authorization', `Bearer ${userToken}`)
                .send(testProduct);
            // Assuming 401 or 403. Check it is not success.
            expect(res.status).not.toBe(201);
            expect(res.status).not.toBe(200);
        });

        it('should allow admins to create products', async () => {
            const res = await request(app)
                .post('/Sales/newProduct')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(testProduct);
            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('message', 'Product created successfully');
            expect(res.body.product).toHaveProperty('sku', testProduct.sku);
        });

        it('should list products for authenticated users', async () => {
            // Create product as admin first
            await request(app)
                .post('/Sales/newProduct')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(testProduct);

            const res = await request(app)
                .get('/Sales/products')
                .set('Authorization', `Bearer ${userToken}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('products');
            expect(Array.isArray(res.body.products)).toBe(true);
            expect(res.body.products.length).toBeGreaterThan(0);
        });

        it('should create an order', async () => {
            // Create product
            await request(app)
                .post('/Sales/newProduct')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(testProduct);

            const res = await request(app)
                .post('/Sales/createOrder')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    items: [
                        { sku: testProduct.sku, quantity: 2 }
                    ]
                });

            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('message', 'Order created successfully');
            expect(res.body.order.total).toBe(200); // 100 * 2
        });

        it('should pay for an order', async () => {
            // Create product & order
            await request(app)
                .post('/Sales/newProduct')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(testProduct);

            await request(app)
                .post('/Sales/createOrder')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    items: [
                        { sku: testProduct.sku, quantity: 1 }
                    ]
                });

            const res = await request(app)
                .post('/Sales/pay')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    paymentRef: 'PAY-12345'
                });

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('message', 'Payment successful');
            expect(res.body.order.status).toBe(true);
            expect(res.body.order.paymentRef).toBe('PAY-12345');
        });
    });
});
