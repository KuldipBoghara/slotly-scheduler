import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from './baseQuery';

/**
 * The single RTK Query API. Each feature adds its endpoints with
 * `baseApi.injectEndpoints`, so all features share one cache and middleware.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['PublicSlots'],
  endpoints: () => ({}),
});
