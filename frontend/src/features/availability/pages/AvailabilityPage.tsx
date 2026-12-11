import { PageHeader } from 'corbel';
import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { availabilitySaved, selectSavedThisSession } from '../availabilitySlice';
import { AvailabilityForm } from '../components/AvailabilityForm';
import { AvailabilityList } from '../components/AvailabilityList';
import { BookingLinkCard } from '../components/BookingLinkCard';
import type { Availability } from '../types';

export default function AvailabilityPage() {
  const dispatch = useAppDispatch();
  const saved = useAppSelector(selectSavedThisSession);

  const handleSaved = useCallback((availability: Availability) => dispatch(availabilitySaved(availability)), [dispatch]);

  return (
    <div className="space-y-6">
      <PageHeader title="Availability" description="Set when you can be booked, then share a booking link." />
      <BookingLinkCard />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <AvailabilityForm onSaved={handleSaved} />
        <AvailabilityList items={saved} />
      </div>
    </div>
  );
}
