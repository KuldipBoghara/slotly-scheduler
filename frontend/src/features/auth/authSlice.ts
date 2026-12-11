import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthSession, User } from './types';

/**
 * Token model:
 *  - access token → this slice only (memory). Never persisted, so it is gone on reload.
 *  - refresh token → httpOnly cookie owned by the server; JS never sees it.
 * On load the app calls /auth/refresh once to get a new access token ("restoring").
 */
export type AuthStatus = 'restoring' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  accessToken: string | null;
  user: User | null;
}

const initialState: AuthState = {
  status: 'restoring',
  accessToken: null,
  user: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    credentialsReceived: (state, { payload }: PayloadAction<AuthSession>) => {
      state.status = 'authenticated';
      state.accessToken = payload.accessToken;
      state.user = payload.user;
    },
    loggedOut: () => ({ ...initialState, status: 'unauthenticated' as const }),
  },
  selectors: {
    selectAuthStatus: (state) => state.status,
    selectAccessToken: (state) => state.accessToken,
    selectCurrentUser: (state) => state.user,
  },
});

export const { credentialsReceived, loggedOut } = authSlice.actions;
export const { selectAuthStatus, selectAccessToken, selectCurrentUser } = authSlice.selectors;
export default authSlice;
