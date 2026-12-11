import { cn } from 'corbel';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { addMonths, formatLongDate, formatMonth, startOfMonth, toDateKey, todayKey } from '@/lib/date';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

interface CalendarProps {
  /** Any date inside the month to show. */
  month: Date;
  onMonthChange: (month: Date) => void;
  /** Selected day, `YYYY-MM-DD`. */
  selected?: string;
  onSelect: (dateKey: string) => void;
  /** Days for which this returns false are shown but cannot be picked. */
  isDateEnabled: (dateKey: string) => boolean;
  /** Earliest month that can be navigated to. */
  minMonth?: Date;
  /** Dims the grid while the month's data loads. */
  loading?: boolean;
  className?: string;
}

/** Inline month calendar (Monday first). Stateless: the parent owns the month and the selection. */
export function Calendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  isDateEnabled,
  minMonth,
  loading = false,
  className,
}: CalendarProps) {
  const first = startOfMonth(month);
  const canGoBack = !minMonth || first > startOfMonth(minMonth);
  const today = todayKey();

  const leadingBlanks = (first.getDay() + 6) % 7; // getDay() is Sunday-first
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1)),
  ];

  return (
    <div className={cn('select-none', className)}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary" aria-live="polite">
          {formatMonth(first)}
        </h3>
        <div className="flex gap-1">
          <NavButton label="Previous month" disabled={!canGoBack} onClick={() => onMonthChange(addMonths(first, -1))}>
            <ChevronLeft size={18} />
          </NavButton>
          <NavButton label="Next month" onClick={() => onMonthChange(addMonths(first, 1))}>
            <ChevronRight size={18} />
          </NavButton>
        </div>
      </div>

      <div
        className={cn('grid grid-cols-7 gap-1 text-center transition-opacity', loading && 'pointer-events-none opacity-50')}
        aria-busy={loading}
      >
        {WEEKDAYS.map((day) => (
          <span key={day} className="pb-2 text-xs font-medium text-text-muted" aria-hidden>
            {day}
          </span>
        ))}
        {cells.map((date, index) => {
          if (!date) return <span key={`blank-${index}`} />;

          const key = toDateKey(date);
          const enabled = isDateEnabled(key);
          const isSelected = key === selected;

          return (
            <button
              key={key}
              type="button"
              disabled={!enabled}
              aria-pressed={isSelected}
              aria-label={`${formatLongDate(date)}${enabled ? ', available' : ''}`}
              onClick={() => onSelect(key)}
              className={cn(
                'mx-auto flex size-10 items-center justify-center rounded-full text-sm transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                enabled
                  ? 'bg-primary-50 font-semibold text-primary hover:bg-primary-100'
                  : 'cursor-not-allowed text-text-muted',
                isSelected && 'bg-primary text-primary-contrast hover:bg-primary-dark',
                key === today && !isSelected && 'ring-1 ring-primary-200',
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-bg-main disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
