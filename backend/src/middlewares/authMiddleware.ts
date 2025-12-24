import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const jwtSecret = process.env.SESSION_SECRET;

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (!jwtSecret) {
    return next(new Error('Server misconfiguration: SESSION_SECRET not set'));
  }
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer') ? authHeader.split(' ')[1] : authHeader;
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, jwtSecret) as any;
    (req as any).user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export default authMiddleware;