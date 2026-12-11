import { EmptyState } from 'corbel';
import { CalendarSearch } from 'lucide-react';
import { Chip } from '@/components/ui/Chip';
import { formatTime, formatTimeRange } from '@/lib/date';
import type { TimeSlot } from '../types';

interface SlotPickerProps {
  slots: TimeSlot[];
  selected: string | null;
  onSelect: (startAt: string) => void;
  disabled?: boolean;
}

export function SlotPicker({ slots, selected, onSelect, disabled }: SlotPickerProps) {
  if (slots.length === 0) {
    return (
      <EmptyState
        className="py-8"
        icon={<CalendarSearch size={22} />}
        title="No times left on this day"
        message="Please pick another date."
      />
    );
  }

  return (
    <div role="group" aria-label="Available times" className="flex flex-wrap gap-2">
      {slots.map((slot) => (
        <Chip
          key={slot.startAt}
          selected={slot.startAt === selected}
          disabled={disabled}
          aria-label={formatTimeRange(slot.startAt, slot.endAt)}
          onClick={() => onSelect(slot.startAt)}
        >
          {formatTime(slot.startAt)}
        </Chip>
      ))}
    </div>
  );
}
