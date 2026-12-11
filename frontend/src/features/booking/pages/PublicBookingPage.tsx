import { Alert, Button, Card, ErrorPage, InlineLoader, PageLoader, getErrorVariant } from 'corbel';
import { CalendarCheck, Clock, Globe } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router';
import { NotFoundPage } from '@/components/NotFoundPage';
import { BrandMark } from '@/components/ui/BrandMark';
import { Calendar } from '@/components/ui/Calendar';
import {
  addMonths,
  browserTimeZone,
  formatLongDate,
  formatMonth,
  formatTimeRange,
  startOfMonth,
  toDateKey,
} from '@/lib/date';
import { getErrorMessage, hasStatus } from '@/lib/errors';
import { useBookSlotMutation, useGetPublicSlotsQuery } from '../bookingApi';
import { BookingForm } from '../components/BookingForm';
import { SlotPicker } from '../components/SlotPicker';
import type { Booking, TimeSlot, VisitorDetails } from '../types';

const groupByLocalDate = (slots: TimeSlot[]): Map<string, TimeSlot[]> => {
  const groups = new Map<string, TimeSlot[]>();
  for (const slot of slots) {
    const key = toDateKey(new Date(slot.startAt));
    groups.set(key, [...(groups.get(key) ?? []), slot]);
  }
  return groups;
};

export default function PublicBookingPage() {
  const { slug = '' } = useParams();
  const [currentMonth] = useState(() => startOfMonth(new Date()));
  const [month, setMonth] = useState(currentMonth);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  // One request per visible month keeps payloads bounded however far ahead availability goes.
  const { data, currentData, error, isLoading, isFetching, refetch } = useGetPublicSlotsQuery(
    { slug, from: month.toISOString(), to: addMonths(month, 1).toISOString() },
    { refetchOnMountOrArgChange: true },
  );
  const [bookSlot, { isLoading: isBooking }] = useBookSlotMutation();

  const slotsByDate = useMemo(() => groupByLocalDate(currentData?.slots ?? []), [currentData]);
  const slotsForDate = slotsByDate.get(selectedDate) ?? [];
  // Derived, so a slot that disappears after a refetch (booked by someone else) is deselected automatically.
  const activeSlot = slotsForDate.find((slot) => slot.startAt === selectedSlot);

  if (hasStatus(error, 404)) {
    return (
      <NotFoundPage
        title="Booking link not found"
        message="This booking link doesn't exist. Check the address or ask the person who shared it for a new link."
      />
    );
  }
  if (isLoading) return <PageLoader className="min-h-screen" label="Loading available times…" />;
  if (error && !data) return <ErrorPage variant={getErrorVariant(error)} onRetry={refetch} className="min-h-screen" />;

  const changeMonth = (next: Date) => {
    setMonth(startOfMonth(next));
    setSelectedDate('');
    setSelectedSlot(null);
  };

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleBook = async (details: VisitorDetails): Promise<boolean> => {
    if (!activeSlot) return false;
    try {
      const booking = await bookSlot({ slug, startAt: activeSlot.startAt, ...details }).unwrap();
      setConfirmed(booking);
      toast.success('Your booking is confirmed.');
      return true;
    } catch (bookError) {
      // Visitor details are kept so they can pick another slot without retyping.
      toast.error(getErrorMessage(bookError));
      return false;
    } finally {
      setSelectedSlot(null);
    }
  };

  const noSlotsThisMonth = !isFetching && currentData && currentData.slots.length === 0;

  return (
    <div className="min-h-screen px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex justify-center">
          <BrandMark />
        </div>

        {confirmed && (
          <Alert tone="success" title="You're booked!" onClose={() => setConfirmed(null)}>
            {formatLongDate(confirmed.startAt)}, {formatTimeRange(confirmed.startAt, confirmed.endAt)} with{' '}
            {data?.host.name}.
          </Alert>
        )}

        <Card flush className="overflow-hidden">
          <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <section className="border-b border-border-default p-6 md:border-r md:border-b-0">
              <p className="text-sm text-text-secondary">Book time with</p>
              <h1 className="mt-1 text-2xl font-semibold text-text-primary">{data?.host.name}</h1>
              <ul className="mt-3 space-y-1 text-sm text-text-secondary">
                <li className="flex items-center gap-2">
                  <Clock size={16} aria-hidden /> {data?.slotDurationMinutes} minutes
                </li>
                <li className="flex items-center gap-2">
                  <Globe size={16} aria-hidden /> Times shown in {browserTimeZone()}
                </li>
              </ul>

              <Calendar
                className="mt-6"
                month={month}
                onMonthChange={changeMonth}
                minMonth={currentMonth}
                selected={selectedDate}
                onSelect={selectDate}
                isDateEnabled={(date) => slotsByDate.has(date)}
                loading={isFetching}
              />

              {error && (
                <Alert
                  tone="error"
                  className="mt-4"
                  action={
                    <Button size="sm" variant="outline" onClick={refetch}>
                      Retry
                    </Button>
                  }
                >
                  {getErrorMessage(error)}
                </Alert>
              )}
              {noSlotsThisMonth && (
                <p className="mt-4 text-sm text-text-secondary">
                  No available times in {formatMonth(month)}. Try the next month.
                </p>
              )}
            </section>

            <section className="flex flex-col p-6" aria-live="polite">
              {selectedDate ? (
                <>
                  <h2 className="font-semibold text-text-primary">{formatLongDate(`${selectedDate}T00:00`)}</h2>
                  <p className="mb-4 text-sm text-text-secondary">Select a time</p>
                  {isFetching && !currentData ? (
                    <InlineLoader label="Loading times…" />
                  ) : (
                    <SlotPicker
                      slots={slotsForDate}
                      selected={activeSlot?.startAt ?? null}
                      onSelect={setSelectedSlot}
                      disabled={isBooking}
                    />
                  )}
                  <BookingForm slot={activeSlot} onBook={handleBook} />
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center py-10 text-center text-sm text-text-secondary">
                  <CalendarCheck size={28} className="mb-3 text-text-muted" aria-hidden />
                  Select a highlighted date to see available times.
                </div>
              )}
            </section>
          </div>
        </Card>
      </div>
    </div>
  );
}
