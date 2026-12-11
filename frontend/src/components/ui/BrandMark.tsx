import { CalendarClock } from 'lucide-react';

export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold text-text-primary">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-contrast">
        <CalendarClock size={18} aria-hidden />
      </span>
      Slotly
    </span>
  );
}
