import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes.js';
import availabilityRoutes from './modules/availability/availability.routes.js';
import {
  bookingLinkRouter,
  bookingRouter,
  publicBookingRouter,
} from './modules/booking-links/bookingLink.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/availability', availabilityRoutes);
router.use('/booking-links', bookingLinkRouter);
router.use('/bookings', bookingRouter);
router.use('/public/booking-links', publicBookingRouter);

export default router;
