import { randomBytes } from 'node:crypto';
import type { Types } from 'mongoose';
import { SLOT_DURATION_MINUTES, SLOT_DURATION_MS } from '../../common/constants.js';
import { AppError } from '../../common/errors/AppError.js';
import { AvailabilityModel } from '../availability/availability.model.js';
import { BookingModel } from './booking.model.js';
import { BookingLinkModel } from './bookingLink.model.js';
import { generateSlots, isSlotStart, type TimeWindow } from './slots.js';

export interface PublicSlotsDto {
  host: { name: string };
  slotDurationMinutes: number;
  slots: TimeWindow[];
}

export interface BookingDto extends TimeWindow {
  id: string;
}

interface CreateBookingInput {
  startAt: Date;
  name: string;
  phone: string;
}

export interface OwnerBookingDto extends BookingDto {
  visitorName: string;
  visitorPhone: string;
  linkSlug: string | null;
}

export interface ListBookingsQuery {
  scope: 'upcoming' | 'past';
  page: number;
  limit: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

/** 9 random bytes → 12 URL-safe characters (72 bits): unguessable, so links can't be enumerated. */
const generateSlug = (): string => randomBytes(9).toString('base64url');

const findLinkOrThrow = async (slug: string) => {
  const link = await BookingLinkModel.findOne({ slug })
    .populate<{ user: { _id: Types.ObjectId; name: string } | null }>('user', 'name')
    .lean();

  if (!link?.user) throw AppError.notFound('This booking link does not exist.');
  return { ...link, user: link.user };
};

export const createBookingLink = async (userId: string): Promise<{ slug: string }> => {
  const link = await BookingLinkModel.create({ slug: generateSlug(), user: userId });
  return { slug: link.slug };
};

export const getAvailableSlots = async (slug: string, from: Date, to: Date): Promise<PublicSlotsDto> => {
  const link = await findLinkOrThrow(slug);
  const effectiveFrom = new Date(Math.max(from.getTime(), Date.now())); // only future slots

  if (effectiveFrom >= to) {
    return { host: { name: link.user.name }, slotDurationMinutes: SLOT_DURATION_MINUTES, slots: [] };
  }

  const [windows, bookings] = await Promise.all([
    AvailabilityModel.find({ user: link.user._id, startAt: { $lt: to }, endAt: { $gt: effectiveFrom } })
      .select('startAt endAt')
      .lean(),
    // Only this link's bookings: the same slot stays open on the owner's other links.
    BookingModel.find({ link: link._id, startAt: { $gte: effectiveFrom, $lt: to } })
      .select('startAt')
      .lean(),
  ]);

  const booked = new Set(bookings.map((booking) => booking.startAt.getTime()));

  return {
    host: { name: link.user.name },
    slotDurationMinutes: SLOT_DURATION_MINUTES,
    slots: generateSlots(windows, booked, effectiveFrom, to),
  };
};

export const createBooking = async (slug: string, { startAt, name, phone }: CreateBookingInput): Promise<BookingDto> => {
  const link = await findLinkOrThrow(slug);
  const endAt = new Date(startAt.getTime() + SLOT_DURATION_MS);

  const window = await AvailabilityModel.findOne({
    user: link.user._id,
    startAt: { $lte: startAt },
    endAt: { $gte: endAt },
  })
    .select('startAt endAt')
    .lean();

  if (!window || !isSlotStart(window, startAt)) {
    throw AppError.unprocessable('This time is not available for booking. Please choose another slot.');
  }

  try {
    const booking = await BookingModel.create({
      link: link._id,
      owner: link.user._id,
      startAt,
      endAt,
      visitorName: name,
      visitorPhone: phone,
    });
    return { id: booking.id, startAt: booking.startAt, endAt: booking.endAt };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw AppError.conflict('Sorry, this slot was just booked. Please choose another time.');
    }
    throw error;
  }
};

/**
 * The owner's bookings across all of their links, one page at a time:
 * upcoming soonest first, past most recent first.
 */
export const listOwnerBookings = async (
  userId: string,
  { scope, page, limit }: ListBookingsQuery,
): Promise<Paginated<OwnerBookingDto>> => {
  // A booking is upcoming until it ends. Filtering on startAt (end = start + slot) keeps the query on the { owner, startAt } index.
  const boundary = new Date(Date.now() - SLOT_DURATION_MS);
  const filter = { owner: userId, startAt: scope === 'upcoming' ? { $gt: boundary } : { $lte: boundary } };

  const [bookings, total] = await Promise.all([
    BookingModel.find(filter)
      .sort({ startAt: scope === 'upcoming' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('startAt endAt visitorName visitorPhone link')
      .populate<{ link: { slug: string } | null }>('link', 'slug')
      .lean(),
    BookingModel.countDocuments(filter),
  ]);

  return {
    items: bookings.map((booking) => ({
      id: String(booking._id),
      startAt: booking.startAt,
      endAt: booking.endAt,
      visitorName: booking.visitorName,
      visitorPhone: booking.visitorPhone,
      linkSlug: booking.link?.slug ?? null,
    })),
    total,
    page,
    limit,
  };
};
