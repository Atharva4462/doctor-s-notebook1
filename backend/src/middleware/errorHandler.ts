import { Request, Response, NextFunction } from 'express';
import { AppError, handleError } from '../utils/errors';
import logger from '../config/logger';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  if (err instanceof AppError) {
    return handleError(err, res);
  }

  // Unknown error
  const statusCode = 500;
  const message = 'Internal Server Error';
  handleError(new AppError(statusCode, message), res);
};
