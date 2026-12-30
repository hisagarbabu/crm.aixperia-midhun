import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, loginSchema, logout, me, refresh } from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validateBody.js';

// Counts failed sign-ins only.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' },
});

export const authRoutes = Router();

authRoutes.post('/login', loginLimiter, validateBody(loginSchema), login);
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout', logout);
authRoutes.get('/me', authenticate, me);
