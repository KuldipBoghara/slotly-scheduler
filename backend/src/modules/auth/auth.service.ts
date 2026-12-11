import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { AppError } from '../../common/errors/AppError.js';
import { SessionModel } from './session.model.js';
import { UserModel, toPublicUser, type PublicUser, type UserDocument } from './user.model.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from './token.service.js';

const BCRYPT_ROUNDS = 12;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface AuthResult {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

type LoginInput = Omit<RegisterInput, 'name'>;

const startSession = async (user: UserDocument): Promise<AuthResult> => {
  const refreshExpiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * DAY_MS);
  const session = await SessionModel.create({ user: user._id, expiresAt: refreshExpiresAt });

  return {
    user: toPublicUser(user),
    accessToken: signAccessToken(user.id),
    refreshToken: signRefreshToken(user.id, session.id, refreshExpiresAt),
    refreshExpiresAt,
  };
};

export const register = async ({ name, email, password }: RegisterInput): Promise<AuthResult> => {
  if (await UserModel.exists({ email })) {
    throw AppError.conflict('An account with this email already exists.');
  }

  const user = await UserModel.create({ name, email, password: await bcrypt.hash(password, BCRYPT_ROUNDS) });
  return startSession(user);
};

export const login = async ({ email, password }: LoginInput): Promise<AuthResult> => {
  const user = await UserModel.findOne({ email }).select('+password');

  // Same message for unknown email and wrong password, so accounts can't be enumerated.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  return startSession(user);
};

/**
 * Rotates the refresh token: the presented session is consumed and a new one
 * issued. A token whose session is already gone (logged out, expired or
 * already rotated) is rejected.
 */
export const refresh = async (refreshToken: string | undefined): Promise<AuthResult> => {
  if (!refreshToken) throw AppError.unauthorized('Please sign in to continue.');

  const { userId, sessionId } = verifyRefreshToken(refreshToken);
  const session = await SessionModel.findOneAndDelete({ _id: sessionId, user: userId, expiresAt: { $gt: new Date() } });
  if (!session) throw AppError.unauthorized('Your session has expired. Please sign in again.');

  const user = await UserModel.findById(userId);
  if (!user) throw AppError.unauthorized('Your session has expired. Please sign in again.');

  return startSession(user);
};

export const logout = async (refreshToken: string | undefined): Promise<void> => {
  if (!refreshToken) return;
  try {
    const { userId, sessionId } = verifyRefreshToken(refreshToken);
    await SessionModel.deleteOne({ _id: sessionId, user: userId });
  } catch {
    // An invalid or expired token has no session to revoke; logout still succeeds.
  }
};
