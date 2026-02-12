import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../utils/errors';

export interface AuthRequest extends Request {
  doctorId?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return next(new AppError(401, 'No authorization token provided'));
    }

    const payload = verifyToken(token) as any;
    const doctorId = payload?.doctorId || payload?.id;
    req.doctorId = doctorId;
    next();
  } catch (error) {
    next(new AppError(401, 'Invalid or expired token'));
  }
};
