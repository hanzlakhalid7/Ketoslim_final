import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  logger.error('Unhandled error:', err);

  // Allow middleware/controllers to set a status on the Error object
  const status = (err as any)?.status ?? 500;
  const message = err instanceof Error ? err.message : 'Internal Server Error';

  res.status(status).json({ error: message });
};

export default errorHandler;
