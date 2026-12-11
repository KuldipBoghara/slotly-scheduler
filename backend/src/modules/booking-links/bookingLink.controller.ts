import type { Request, Response } from 'express';
import { sendSuccess } from '../../common/utils/response.js';
import { getAuthUserId } from '../auth/auth.middleware.js';
import * as bookingLinkService from './bookingLink.service.js';

type SlugParams = { slug: string };

export const create = async (req: Request, res: Response) => {
  const link = await bookingLinkService.createBookingLink(getAuthUserId(req));
  return sendSuccess(res, link, 'Booking link generated.', 201);
};

export const getSlots = async (req: Request<SlugParams>, res: Response) => {
  const { from, to } = req.query as unknown as { from: Date; to: Date };
  return sendSuccess(res, await bookingLinkService.getAvailableSlots(req.params.slug, from, to));
};

export const book = async (req: Request<SlugParams>, res: Response) => {
  const booking = await bookingLinkService.createBooking(req.params.slug, req.body);
  return sendSuccess(res, booking, 'Your booking is confirmed.', 201);
};

export const listMine = async (req: Request, res: Response) => {
  const query = req.query as unknown as bookingLinkService.ListBookingsQuery;
  return sendSuccess(res, await bookingLinkService.listOwnerBookings(getAuthUserId(req), query));
};
