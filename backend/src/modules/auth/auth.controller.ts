import type { CookieOptions, Request, Response } from 'express';
import { env } from '../../config/env.js';
import { sendSuccess } from '../../common/utils/response.js';
import * as authService from './auth.service.js';

const REFRESH_COOKIE = 'refreshToken';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  // SameSite=None is only accepted by browsers on secure cookies.
  secure: env.isProduction || env.COOKIE_SAME_SITE === 'none',
  sameSite: env.COOKIE_SAME_SITE,
  // Sent only to the auth routes, never with regular API calls.
  path: '/api/auth',
};

/** Sets the refresh cookie and returns only what the client keeps in memory. */
const respondWithSession = (res: Response, result: authService.AuthResult, message: string, statusCode = 200) => {
  res.cookie(REFRESH_COOKIE, result.refreshToken, { ...cookieOptions, expires: result.refreshExpiresAt });
  return sendSuccess(res, { accessToken: result.accessToken, user: result.user }, message, statusCode);
};

const readRefreshCookie = (req: Request): string | undefined => req.cookies?.[REFRESH_COOKIE];

export const register = async (req: Request, res: Response) =>
  respondWithSession(res, await authService.register(req.body), 'Account created successfully.', 201);

export const login = async (req: Request, res: Response) =>
  respondWithSession(res, await authService.login(req.body), 'Signed in successfully.');

export const refresh = async (req: Request, res: Response) => {
  try {
    return respondWithSession(res, await authService.refresh(readRefreshCookie(req)), 'Session refreshed.');
  } catch (error) {
    res.clearCookie(REFRESH_COOKIE, cookieOptions);
    throw error;
  }
};

export const logout = async (req: Request, res: Response) => {
  await authService.logout(readRefreshCookie(req));
  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  return sendSuccess(res, null, 'Signed out successfully.');
};
