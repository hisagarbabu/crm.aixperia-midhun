import type { CookieOptions, Response } from 'express';
import { isProduction } from '../config/env.js';
import { ACCESS_TOKEN_TTL_MS, REFRESH_TOKEN_TTL_MS } from './authTokens.js';

export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';

const baseOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'strict',
};
const accessOptions: CookieOptions = { ...baseOptions, path: '/api' };
const refreshOptions: CookieOptions = { ...baseOptions, path: '/api/auth' };

export const setAccessCookie = (res: Response, token: string): void => {
  res.cookie(ACCESS_COOKIE, token, { ...accessOptions, maxAge: ACCESS_TOKEN_TTL_MS });
};

export const setRefreshCookie = (res: Response, token: string): void => {
  res.cookie(REFRESH_COOKIE, token, { ...refreshOptions, maxAge: REFRESH_TOKEN_TTL_MS });
};

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie(ACCESS_COOKIE, accessOptions);
  res.clearCookie(REFRESH_COOKIE, refreshOptions);
};
