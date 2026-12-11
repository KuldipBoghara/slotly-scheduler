export interface TimeSlot {
  /** ISO instant */
  startAt: string;
  /** ISO instant */
  endAt: string;
}

export interface PublicSlots {
  host: { name: string };
  slotDurationMinutes: number;
  slots: TimeSlot[];
}

export interface PublicSlotsRequest {
  slug: string;
  from: string;
  to: string;
}

export interface Booking extends TimeSlot {
  id: string;
}

export interface VisitorDetails {
  name: string;
  phone: string;
}

export interface BookSlotRequest extends VisitorDetails {
  slug: string;
  startAt: string;
}

export type BookingScope = 'upcoming' | 'past';

/** A booking as its owner sees it, with the visitor's contact details. */
export interface OwnerBooking extends Booking {
  visitorName: string;
  visitorPhone: string;
  linkSlug: string | null;
}

export interface ListBookingsRequest {
  scope: BookingScope;
  page: number;
  limit: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
