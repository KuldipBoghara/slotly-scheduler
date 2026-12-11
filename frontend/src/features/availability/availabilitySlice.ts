import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { loggedOut } from '@/features/auth/authSlice';
import type { Availability } from './types';

/**
 * Availability saved during this browser session, built only from save
 * responses (the brief asks for no list API). Held in memory, never persisted:
 * it survives moving between tabs but a page refresh clears it.
 */
const availabilitySlice = createSlice({
  name: 'availability',
  initialState: { savedThisSession: [] as Availability[] },
  reducers: {
    availabilitySaved: (state, { payload }: PayloadAction<Availability>) => {
      state.savedThisSession.push(payload);
      state.savedThisSession.sort((a, b) => a.startAt.localeCompare(b.startAt));
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loggedOut, (state) => {
      state.savedThisSession = [];
    });
  },
  selectors: {
    selectSavedThisSession: (state) => state.savedThisSession,
  },
});

export const { availabilitySaved } = availabilitySlice.actions;
export const { selectSavedThisSession } = availabilitySlice.selectors;
export default availabilitySlice;
