import { combineSlices, configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authSlice from '@/features/auth/authSlice';
import availabilitySlice from '@/features/availability/availabilitySlice';
import { baseApi } from '@/services/api/baseApi';

const rootReducer = combineSlices(authSlice, availabilitySlice, baseApi);

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
});

// Refetch on window focus / reconnect where a query opts in.
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
