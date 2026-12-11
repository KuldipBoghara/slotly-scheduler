import type { Request, Response } from 'express';
import { sendSuccess } from '../../common/utils/response.js';
import { getAuthUserId } from '../auth/auth.middleware.js';
import * as availabilityService from './availability.service.js';

export const create = async (req: Request, res: Response) => {
  const availability = await availabilityService.createAvailability(getAuthUserId(req), req.body);
  return sendSuccess(res, availability, 'Availability saved.', 201);
};
