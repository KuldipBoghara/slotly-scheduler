export interface Availability {
  id: string;
  /** ISO instant */
  startAt: string;
  /** ISO instant */
  endAt: string;
}

export interface CreateAvailabilityRequest {
  startAt: string;
  endAt: string;
}

export interface BookingLink {
  slug: string;
}
