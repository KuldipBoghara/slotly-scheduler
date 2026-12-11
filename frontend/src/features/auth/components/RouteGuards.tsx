import { PageLoader } from 'corbel';
import { Navigate, Outlet, useLocation, type Location } from 'react-router';
import { useAppSelector } from '@/app/hooks';
import { selectAuthStatus } from '../authSlice';

export const HOME_PATH = '/availability';

/** Renders child routes only for signed-in users; others go to the login page and come back afterwards. */
export function ProtectedRoute() {
  const status = useAppSelector(selectAuthStatus);
  const location = useLocation();

  if (status === 'restoring') return <PageLoader className="min-h-screen" label="Loading your session…" />;
  if (status === 'unauthenticated') return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/**
 * Login / register. Once signed in (including right after a successful
 * login), the user is sent back to the page they originally asked for.
 */
export function GuestRoute() {
  const status = useAppSelector(selectAuthStatus);
  const location = useLocation();
  const from = (location.state as { from?: Location } | null)?.from;

  if (status === 'restoring') return <PageLoader className="min-h-screen" label="Loading your session…" />;
  if (status === 'authenticated') return <Navigate to={from ?? HOME_PATH} replace />;
  return <Outlet />;
}
