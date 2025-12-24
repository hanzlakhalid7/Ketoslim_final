import { Request, Response, NextFunction } from 'express';

const adminOnlyMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = (req as any).user; 
        if (user && user.role === 'admin') {
            return next();
        } else {
            return res.status(403).json({ message: 'Access denied: Admins only' });
        }
    } catch (error) {
        return next(error as any);
    }
};

export default adminOnlyMiddleware;