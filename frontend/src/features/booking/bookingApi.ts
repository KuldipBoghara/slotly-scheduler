import { baseApi } from '@/services/api/baseApi';
import type { ApiResponse } from '@/services/api/types';
import type {
  Booking,
  BookSlotRequest,
  ListBookingsRequest,
  OwnerBooking,
  Paginated,
  PublicSlots,
  PublicSlotsRequest,
} from './types';

const slotsUrl = (slug: string) => `/public/booking-links/${encodeURIComponent(slug)}`;

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPublicSlots: build.query<PublicSlots, PublicSlotsRequest>({
      query: ({ slug, from, to }) => ({ url: `${slotsUrl(slug)}/slots`, params: { from, to } }),
      transformResponse: (response: ApiResponse<PublicSlots>) => response.data,
      providesTags: (_result, _error, { slug }) => [{ type: 'PublicSlots', id: slug }],
    }),

    bookSlot: build.mutation<Booking, BookSlotRequest>({
      query: ({ slug, ...body }) => ({ url: `${slotsUrl(slug)}/bookings`, method: 'POST', body }),
      transformResponse: (response: ApiResponse<Booking>) => response.data,
      // Refetch on success and on failure: a 409 means our view of free slots is stale.
      invalidatesTags: (_result, _error, { slug }) => [{ type: 'PublicSlots', id: slug }],
    }),

    /** Owner's bookings across all their links (beyond the brief — see README). */
    getMyBookings: build.query<Paginated<OwnerBooking>, ListBookingsRequest>({
      query: (params) => ({ url: '/bookings', params }),
      transformResponse: (response: ApiResponse<Paginated<OwnerBooking>>) => response.data,
    }),
  }),
});

export const { useGetPublicSlotsQuery, useBookSlotMutation, useGetMyBookingsQuery } = bookingApi;
