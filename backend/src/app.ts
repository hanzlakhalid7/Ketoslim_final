import express from 'express';
import cors from 'cors';
import Auth from './routes/authRoutes';
import Form from './routes/formsRoutes';
import Result from './routes/resultRoutes';
import Sales from './routes/salesRoutes';
import mealPlanRoutes from './routes/mealPlanRoutes';
import errorHandler from './middlewares/errorHandler'
import authMiddleware from './middlewares/authMiddleware';
import httpLogger from './middlewares/httpLogger';

const app = express();

app.use(httpLogger);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/Auth', Auth);
app.use('/Result', authMiddleware, Result);
app.use('/Sales', Sales);
app.use('/Form', Form);
app.use('/MealPlan', mealPlanRoutes);


app.get('/', (_req, res) => res.json({ message: 'Welcome to the API' }));

// Error handling (should be last)
app.use(errorHandler as any);

export default app;