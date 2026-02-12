import { Router } from 'express';
import * as authController from '../controllers/authController';
import { validateRequest } from '../middleware/validation';
import { doctorRegisterSchema, doctorLoginSchema } from '../utils/validation';
import { authLimiter } from '../middleware/rateLimiter';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Public routes
router.post(
  '/register',
  authLimiter,
  validateRequest(doctorRegisterSchema),
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validateRequest(doctorLoginSchema),
  authController.login
);

// Protected routes
router.get('/me', authMiddleware, authController.me);

export default router;
