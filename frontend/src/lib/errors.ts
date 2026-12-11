import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { ApiErrorBody } from '@/services/api/types';

type RequestError = FetchBaseQueryError | SerializedError | undefined;

const isFetchError = (error: unknown): error is FetchBaseQueryError =>
  typeof error === 'object' && error !== null && 'status' in error;

/** A user-facing message for any RTK Query / thrown error. */
export const getErrorMessage = (error: unknown, fallback = 'Something went wrong. Please try again.'): string => {
  if (isFetchError(error)) {
    if (error.status === 'FETCH_ERROR') return 'Unable to reach the server. Check your connection and try again.';
    if (error.status === 'TIMEOUT_ERROR') return 'The request timed out. Please try again.';
    const body = error.data as ApiErrorBody | undefined;
    return body?.message ?? fallback;
  }
  if (error instanceof Error || (typeof error === 'object' && error !== null && 'message' in error)) {
    return (error as SerializedError).message ?? fallback;
  }
  return fallback;
};

export const hasStatus = (error: RequestError, status: number): boolean => isFetchError(error) && error.status === status;
