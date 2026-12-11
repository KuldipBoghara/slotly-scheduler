import { baseApi } from '@/services/api/baseApi';
import type { ApiResponse } from '@/services/api/types';
import type { Availability, BookingLink, CreateAvailabilityRequest } from './types';

export const availabilityApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // There is deliberately no "list availability" query: the page shows what
    // the save responses return, held in local state only.
    createAvailability: build.mutation<Availability, CreateAvailabilityRequest>({
      query: (body) => ({ url: '/availability', method: 'POST', body }),
      transformResponse: (response: ApiResponse<Availability>) => response.data,
    }),

    generateBookingLink: build.mutation<BookingLink, void>({
      query: () => ({ url: '/booking-links', method: 'POST' }),
      transformResponse: (response: ApiResponse<BookingLink>) => response.data,
    }),
  }),
});

export const { useCreateAvailabilityMutation, useGenerateBookingLinkMutation } = availabilityApi;
