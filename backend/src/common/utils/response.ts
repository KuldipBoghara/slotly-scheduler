import type { Response } from 'express';

/** Every successful response has the same envelope: `{ message, data }`. */
export const sendSuccess = <T>(res: Response, data: T, message = 'Success', statusCode = 200): Response =>
  res.status(statusCode).json({ message, data });
