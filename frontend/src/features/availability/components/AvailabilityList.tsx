import { Card, CardHeader, EmptyState } from 'corbel';
import { CalendarDays, Clock } from 'lucide-react';
import { formatDate, formatTimeRange } from '@/lib/date';
import type { Availability } from '../types';

interface AvailabilityListProps {
  items: Availability[];
}

export function AvailabilityList({ items }: AvailabilityListProps) {
  return (
    <Card>
      <CardHeader
        title="Saved availability"
        description="Saved in this session. The list clears on page refresh; your availability stays saved."
      />
      {items.length === 0 ? (
        <EmptyState
          className="py-10"
          icon={<CalendarDays size={22} />}
          title="Nothing saved yet"
          message="Availability you save will appear here."
        />
      ) : (
        <ul className="mt-4 divide-y divide-border-default">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="flex items-center gap-2 text-sm font-medium text-text-primary">
                <CalendarDays size={16} className="text-text-muted" aria-hidden />
                {formatDate(item.startAt)}
              </span>
              <span className="flex items-center gap-2 text-sm text-text-secondary">
                <Clock size={16} className="text-text-muted" aria-hidden />
                {formatTimeRange(item.startAt, item.endAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
