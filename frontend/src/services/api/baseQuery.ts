import {
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import toast from 'react-hot-toast';
import { credentialsReceived, loggedOut } from '@/features/auth/authSlice';
import type { AuthSession } from '@/features/auth/types';
import { env } from '@/lib/env';
import type { ApiResponse } from './types';

interface StateWithAuth {
  auth: { accessToken: string | null; status: string };
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiBaseUrl,
  credentials: 'include', // lets the browser send the httpOnly refresh cookie
  timeout: 30_000,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithAuth).auth.accessToken;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

let refreshInFlight: Promise<AuthSession | null> | null = null;

/**
 * Exchanges the refresh cookie for a new access token.
 * Concurrent callers share one request: the server rotates the refresh token,
 * so a second parallel refresh would present an already-consumed token.
 */
export const refreshSession = (api: BaseQueryApi): Promise<AuthSession | null> => {
  refreshInFlight ??= (async () => {
    const wasAuthenticated = (api.getState() as StateWithAuth).auth.status === 'authenticated';
    const result = await rawBaseQuery({ url: '/auth/refresh', method: 'POST' }, api, {});
    const session = (result.data as ApiResponse<AuthSession> | undefined)?.data ?? null;

    if (session) {
      api.dispatch(credentialsReceived(session));
    } else {
      api.dispatch(loggedOut());
      if (wasAuthenticated) toast.error('Your session has expired. Please sign in again.');
    }
    return session;
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
};

/** On a 401 from a protected endpoint: refresh once, then replay the original request. */
export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  const url = typeof args === 'string' ? args : args.url;
  const isAuthEndpoint = url.startsWith('/auth/'); // a 401 there means bad credentials, not an expired token

  if (result.error?.status === 401 && !isAuthEndpoint && (await refreshSession(api))) {
    result = await rawBaseQuery(args, api, extraOptions);
  }

  return result;
};
