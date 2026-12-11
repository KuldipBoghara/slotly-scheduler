import { baseApi } from '@/services/api/baseApi';
import { refreshSession } from '@/services/api/baseQuery';
import type { ApiResponse } from '@/services/api/types';
import { credentialsReceived, loggedOut } from './authSlice';
import type { AuthSession, LoginRequest, RegisterRequest } from './types';

/** Stores the session once the request succeeds; the component only handles UI feedback. */
const storeSessionOnSuccess = async (
  _arg: unknown,
  { dispatch, queryFulfilled }: { dispatch: (action: unknown) => unknown; queryFulfilled: Promise<{ data: AuthSession }> },
) => {
  try {
    const { data } = await queryFulfilled;
    dispatch(credentialsReceived(data));
  } catch {
    // The component shows the error.
  }
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    register: build.mutation<AuthSession, RegisterRequest>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: (response: ApiResponse<AuthSession>) => response.data,
      onQueryStarted: storeSessionOnSuccess,
    }),

    login: build.mutation<AuthSession, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: (response: ApiResponse<AuthSession>) => response.data,
      onQueryStarted: storeSessionOnSuccess,
    }),

    /** Called once on app start: the access token lives only in memory, so a reload needs a new one. */
    restoreSession: build.mutation<AuthSession | null, void>({
      queryFn: async (_arg, api) => ({ data: await refreshSession(api) }),
    }),

    logout: build.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        // Sign out locally even if the request fails; the session expires on its own.
        await queryFulfilled.catch(() => undefined);
        dispatch(loggedOut());
        dispatch(baseApi.util.resetApiState());
      },
    }),
  }),
});

export const { useRegisterMutation, useLoginMutation, useLogoutMutation } = authApi;
