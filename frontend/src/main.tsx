import { ErrorBoundary } from 'corbel';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import { AppRoutes } from '@/app/router';
import { store } from '@/app/store';
import { authApi } from '@/features/auth/authApi';
import './index.css';

// The access token is kept in memory only, so every page load starts by
// exchanging the httpOnly refresh cookie for a new one.
void store.dispatch(authApi.endpoints.restoreSession.initiate());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
        <Toaster position="top-center" toastOptions={{ duration: 4000, style: { fontSize: '14px' } }} />
      </Provider>
    </ErrorBoundary>
  </StrictMode>,
);
