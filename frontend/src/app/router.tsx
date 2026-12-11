import { PageLoader } from 'corbel';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from '@/components/layouts/AppLayout';
import NotFoundPage from '@/components/NotFoundPage';
import { GuestRoute, HOME_PATH, ProtectedRoute } from '@/features/auth/components/RouteGuards';

// Route-level code splitting: the public booking page never downloads the owner's pages and vice versa.
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const AvailabilityPage = lazy(() => import('@/features/availability/pages/AvailabilityPage'));
const BookingsPage = lazy(() => import('@/features/booking/pages/BookingsPage'));
const PublicBookingPage = lazy(() => import('@/features/booking/pages/PublicBookingPage'));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader className="min-h-screen" />}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path={HOME_PATH} element={<AvailabilityPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
          </Route>
        </Route>

        {/* Public: no session needed */}
        <Route path="/book/:slug" element={<PublicBookingPage />} />

        <Route path="/" element={<Navigate to={HOME_PATH} replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
