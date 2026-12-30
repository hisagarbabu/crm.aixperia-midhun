import type { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/authService.js';
import { AppError } from '../utils/AppError.js';
import {
  REFRESH_COOKIE,
  clearAuthCookies,
  setAccessCookie,
  setRefreshCookie,
} from '../utils/authCookies.js';
import { newPasswordSchema } from '../utils/password.js';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: newPasswordSchema,
});

const readRefreshToken = (req: Pick<Request, 'cookies'>): string | undefined => {
  const token: unknown = req.cookies[REFRESH_COOKIE];
  return typeof token === 'string' ? token : undefined;
};

export const login = async (
  req: Request<unknown, unknown, z.infer<typeof loginSchema>>,
  res: Response,
) => {
  const result = await authService.login(req.body.email, req.body.password);
  setAccessCookie(res, result.accessToken);
  setRefreshCookie(res, result.refreshToken);
  res.json({ success: true, data: { user: result.user } });
};

export const refresh = async (req: Request, res: Response) => {
  const token = readRefreshToken(req);
  if (!token) throw new AppError(401, 'Authentication required');
  setAccessCookie(res, await authService.refreshAccessToken(token));
  res.json({ success: true, data: null });
};

export const logout = async (req: Request, res: Response) => {
  const token = readRefreshToken(req);
  if (token) await authService.logout(token);
  clearAuthCookies(res);
  res.json({ success: true, data: null });
};

export const me = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, 'Authentication required');
  res.json({ success: true, data: { user: await authService.getUser(req.user.id) } });
};

export const changePassword = async (
  req: Request<unknown, unknown, z.infer<typeof changePasswordSchema>>,
  res: Response,
) => {
  if (!req.user) throw new AppError(401, 'Authentication required');
  const { currentPassword, newPassword } = req.body;
  const user = await authService.changePassword(
    req.user.id,
    currentPassword,
    newPassword,
    readRefreshToken(req),
  );
  res.json({ success: true, data: { user } });
};
