import { Button, cn } from 'corbel';
import { LogOut } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useAppSelector } from '@/app/hooks';
import { BrandMark } from '@/components/ui/BrandMark';
import { useLogoutMutation } from '@/features/auth/authApi';
import { selectCurrentUser } from '@/features/auth/authSlice';

const NAV_ITEMS = [
  { to: '/availability', label: 'Availability' },
  { to: '/bookings', label: 'Bookings' },
];

/** Shell for signed-in pages: top bar with navigation, the user and sign-out. */
export function AppLayout() {
  const user = useAppSelector(selectCurrentUser);
  const [logout, { isLoading }] = useLogoutMutation();

  return (
    <div className="min-h-screen">
      <header className="border-b border-border-default bg-bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <BrandMark />
            <nav aria-label="Main" className="flex gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      isActive ? 'bg-primary-50 text-primary' : 'text-text-secondary hover:bg-bg-main hover:text-text-primary',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-text-secondary md:inline">{user?.name}</span>
            <Button
              variant="outline"
              size="sm"
              startIcon={<LogOut size={16} />}
              loading={isLoading}
              onClick={() => void logout()}
            >
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
