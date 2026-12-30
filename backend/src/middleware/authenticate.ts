import type { RequestHandler } from 'express';
import type { UserRole } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { ACCESS_COOKIE } from '../utils/authCookies.js';
import { verifyAccessToken, type AuthUser } from '../utils/authTokens.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const authenticate: RequestHandler = (req, _res, next) => {
  const token: unknown = req.cookies[ACCESS_COOKIE];
  const user = typeof token === 'string' ? verifyAccessToken(token) : null;
  if (!user) throw new AppError(401, 'Authentication required');
  req.user = user;
  next();
};

/**
 * Use after authenticate, e.g. router.delete('/:id', authenticate, authorize('admin'), remove).
 * A superadmin is always allowed.
 */
export const authorize =
  (...roles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || (req.user.role !== 'superadmin' && !roles.includes(req.user.role))) {
      throw new AppError(403, 'You do not have permission to do this');
    }
    next();
  };
