import type { Request, RequestHandler } from 'express';
import { AppError } from '../../common/errors/AppError.js';
import { verifyAccessToken } from './token.service.js';

declare global {
  namespace Express {
    interface Request {
      /** Set by `authenticate` on protected routes. */
      userId?: string;
    }
  }
}

/** Stateless: verifies the Bearer access token's signature and expiry, no DB lookup. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
  if (scheme !== 'Bearer' || !token) return next(AppError.unauthorized());

  req.userId = verifyAccessToken(token).userId;
  next();
};

/** The authenticated user's id; only valid behind `authenticate`. */
export const getAuthUserId = (req: Request): string => {
  if (!req.userId) throw AppError.unauthorized();
  return req.userId;
};
