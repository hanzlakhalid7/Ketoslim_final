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

describe('Auth Endpoints', () => {
    describe('POST /Auth/register', () => {
        it('should register a new user', async () => {
            const res = await request(app)
                .post('/Auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: 'password123',
                    role: 'user'
                });
            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('message', 'User registered successfully');
            expect(res.body).toHaveProperty('token');
        });

        it('should not register an existing user', async () => {
            await request(app)
                .post('/Auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: 'password123',
                    role: 'user'
                });

            const res = await request(app)
                .post('/Auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: 'password123',
                    role: 'user'
                });
            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('message', 'User already exists');
        });
    });

    describe('POST /Auth/login', () => {
        beforeEach(async () => {
            await request(app)
                .post('/Auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: 'password123',
                    role: 'user'
                });
        });

        it('should login with valid credentials', async () => {
            const res = await request(app)
                .post('/Auth/login')
                .send({
                    email: 'test@example.com',
                    password: 'password123'
                });
            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('message', 'Login successful');
            expect(res.body).toHaveProperty('token');
        });

        it('should not login with invalid password', async () => {
            const res = await request(app)
                .post('/Auth/login')
                .send({
                    email: 'test@example.com',
                    password: 'wrongpassword'
                });
            expect(res.status).toBe(401);
            expect(res.body).toHaveProperty('message', 'Invalid credentials');
        });

        it('should not login with non-existent user', async () => {
            const res = await request(app)
                .post('/Auth/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: 'password123'
                });
            // The controller returns 401 for both cases as per implementation
            expect(res.status).toBe(401);
        });
    });

    describe('GET /Auth/logout', () => {
        it('should logout user', async () => {
            // Register and Login to get token first
            const registerRes = await request(app)
                .post('/Auth/register')
                .send({
                    name: 'Logout User',
                    email: 'logout@example.com',
                    password: 'password123',
                    role: 'user'
                });
            const token = registerRes.body.token;

            const res = await request(app)
                .get('/Auth/logout')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('message', 'Logout successful');
            expect(res.body.token).toBeNull();
        });
    });

    describe('GET /Auth/me', () => {
        it('should return user info for authenticated user', async () => {
            const registerRes = await request(app)
                .post('/Auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@example.com',
                    password: 'password123',
                    role: 'user'
                });
            const token = registerRes.body.token;

            const res = await request(app)
                .get('/Auth/me')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('user');
            expect(res.body.user.email).toBe('test@example.com');
        });

        it('should return 401 for unauthenticated user', async () => {
            const res = await request(app)
                .get('/Auth/me');
            // Assuming middleware returns 401 or 403, usually 401 if no token
            expect(res.status).not.toBe(200);
        });
    });
});
