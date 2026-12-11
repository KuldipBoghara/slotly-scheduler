import { Card, DataTable, PageHeader, Tabs, type Column } from 'corbel';
import { useState } from 'react';
import { formatDate, formatTimeRange } from '@/lib/date';
import { getErrorMessage } from '@/lib/errors';
import { useGetMyBookingsQuery } from '../bookingApi';
import type { BookingScope, OwnerBooking } from '../types';

const TABS: { value: BookingScope; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

const COLUMNS: Column<OwnerBooking>[] = [
  { key: 'date', header: 'Date', cell: (b) => <span className="font-medium">{formatDate(b.startAt)}</span> },
  { key: 'time', header: 'Time', cell: (b) => formatTimeRange(b.startAt, b.endAt) },
  { key: 'visitorName', header: 'Name' },
  {
    key: 'visitorPhone',
    header: 'Phone',
    cell: (b) => (
      <a href={`tel:${b.visitorPhone.replace(/[^\d+]/g, '')}`} className="text-primary hover:underline">
        {b.visitorPhone}
      </a>
    ),
  },
  {
    key: 'link',
    header: 'Booking link',
    cell: (b) => <code className="text-xs text-text-secondary">{b.linkSlug ? `/book/${b.linkSlug}` : '—'}</code>,
  },
];

/** Bookings made on any of the owner's links. (Beyond the brief — see README.) */
export default function BookingsPage() {
  const [scope, setScope] = useState<BookingScope>('upcoming');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data, error, isFetching, refetch } = useGetMyBookingsQuery(
    { scope, page, limit },
    { refetchOnMountOrArgChange: true },
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Bookings" description="Appointments people have booked through your links." />
      <Card flush className="overflow-hidden">
        <Tabs<BookingScope>
          id="bookings"
          items={TABS}
          value={scope}
          onChange={(next) => {
            setScope(next);
            setPage(1);
          }}
          className="px-4"
        />
        <div role="tabpanel" id={`bookings-panel-${scope}`} aria-labelledby={`bookings-tab-${scope}`}>
          <DataTable
            caption={`${scope === 'upcoming' ? 'Upcoming' : 'Past'} bookings`}
            columns={COLUMNS}
            rows={data?.items ?? []}
            getRowKey={(b) => b.id}
            loading={isFetching}
            error={error ? getErrorMessage(error) : undefined}
            onRetry={refetch}
            emptyTitle={scope === 'upcoming' ? 'No upcoming bookings' : 'No past bookings'}
            emptyMessage={scope === 'upcoming' ? 'Share a booking link to start receiving appointments.' : undefined}
            className="rounded-none border-0"
            pagination={{
              page,
              pageSize: limit,
              total: data?.total ?? 0,
              onPageChange: setPage,
              onPageSizeChange: (size) => {
                setLimit(size);
                setPage(1);
              },
            }}
          />
        </div>
      </Card>
    </div>
  );
}
