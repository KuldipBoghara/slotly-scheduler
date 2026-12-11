import { Router } from 'express';
import { bookingLimiter } from '../../common/middlewares/rateLimiter.js';
import { validate } from '../../common/middlewares/validate.js';
import { authenticate } from '../auth/auth.middleware.js';
import * as bookingLinkController from './bookingLink.controller.js';
import { createBookingSchema, listBookingsQuerySchema, slotsQuerySchema } from './bookingLink.validator.js';

/** Owner-side: generate links. */
export const bookingLinkRouter = Router();
bookingLinkRouter.post('/', authenticate, bookingLinkController.create);

/** Owner-side: bookings made on any of the owner's links. (Beyond the brief — see README.) */
export const bookingRouter = Router();
bookingRouter.get('/', authenticate, validate({ query: listBookingsQuerySchema }), bookingLinkController.listMine);

/** Visitor-side: no authentication, the unguessable slug is the access key. */
export const publicBookingRouter = Router();
publicBookingRouter.get('/:slug/slots', validate({ query: slotsQuerySchema }), bookingLinkController.getSlots);
publicBookingRouter.post(
  '/:slug/bookings',
  bookingLimiter,
  validate({ body: createBookingSchema }),
  bookingLinkController.book,
);
