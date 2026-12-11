import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../common/errors/AppError.js';

const ISSUER = 'scheduler-api';
const AUDIENCE = 'scheduler-app';

/** Short-lived and stateless: verified by signature only, never stored server-side. */
export const signAccessToken = (userId: string): string =>
  jwt.sign({}, env.ACCESS_TOKEN_SECRET, {
    subject: userId,
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: env.ACCESS_TOKEN_TTL as SignOptions['expiresIn'],
  });

/** Bound to a Session document through `jti`, so it can be revoked and rotated. */
export const signRefreshToken = (userId: string, sessionId: string, expiresAt: Date): string =>
  jwt.sign({ exp: Math.floor(expiresAt.getTime() / 1000) }, env.REFRESH_TOKEN_SECRET, {
    subject: userId,
    jwtid: sessionId,
    issuer: ISSUER,
    audience: AUDIENCE,
  });

const verify = (token: string, secret: string): JwtPayload => {
  const payload = jwt.verify(token, secret, { issuer: ISSUER, audience: AUDIENCE });
  if (typeof payload === 'string' || !payload.sub) throw new Error('Malformed token payload');
  return payload;
};

export const verifyAccessToken = (token: string): { userId: string } => {
  try {
    return { userId: verify(token, env.ACCESS_TOKEN_SECRET).sub! };
  } catch {
    throw AppError.unauthorized('Your session has expired. Please sign in again.');
  }
};

export const verifyRefreshToken = (token: string): { userId: string; sessionId: string } => {
  try {
    const payload = verify(token, env.REFRESH_TOKEN_SECRET);
    if (!payload.jti) throw new Error('Missing jti');
    return { userId: payload.sub!, sessionId: payload.jti };
  } catch {
    throw AppError.unauthorized('Your session has expired. Please sign in again.');
  }
};
