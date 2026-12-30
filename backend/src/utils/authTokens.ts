import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { USER_ROLES, type UserRole } from '../models/User.js';

export const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface AuthUser {
  id: string;
  role: UserRole;
}

export const signAccessToken = ({ id, role }: AuthUser): string =>
  jwt.sign({ role }, env.JWT_SECRET, {
    subject: id,
    algorithm: 'HS256',
    expiresIn: ACCESS_TOKEN_TTL_MS / 1000,
  });

/** Returns null when the token is invalid or expired. */
export const verifyAccessToken = (token: string): AuthUser | null => {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub) return null;
    const role = USER_ROLES.find((r) => r === payload.role);
    return role ? { id: payload.sub, role } : null;
  } catch {
    return null;
  }
};

export const createRefreshToken = (): string => randomBytes(32).toString('base64url');

/** Only the hash is stored, so a database leak does not expose usable tokens. */
export const hashRefreshToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');
