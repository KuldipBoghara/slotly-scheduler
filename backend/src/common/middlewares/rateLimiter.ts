import { rateLimit } from 'express-rate-limit';

const createLimiter = (limit: number, windowMinutes: number) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many requests. Please try again in a few minutes.' },
  });

// ponytail: in-memory store is per process; switch to a shared store (Redis) when running multiple instances.
/** Brute-force protection for credential endpoints. */
export const authLimiter = createLimiter(20, 15);

/** Slows down automated slot grabbing on public booking links. */
export const bookingLimiter = createLimiter(30, 15);
