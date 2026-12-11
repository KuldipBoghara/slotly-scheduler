import { toISODate } from 'corbel';

/** Must match the API's slot length. */
export const SLOT_DURATION_MINUTES = 30;

/** Local calendar day of an instant, as `YYYY-MM-DD`. */
export const toDateKey = (date: Date): string => toISODate(date);

export const todayKey = (): string => toDateKey(new Date());

/** Local wall-clock date (`YYYY-MM-DD`) + time (`HH:mm`) → the instant it denotes in this browser's timezone. */
export const combineDateAndTime = (date: string, time: string): Date => new Date(`${date}T${time}:00`);

export const minutesBetween = (start: string, end: string): number => {
  const toMinutes = (time: string) => {
    const [hours = 0, minutes = 0] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  return toMinutes(end) - toMinutes(start);
};

export const startOfMonth = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), 1);

export const addMonths = (date: Date, months: number): Date =>
  new Date(date.getFullYear(), date.getMonth() + months, 1);

export const isSameMonth = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const longDateFormatter = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
const monthFormatter = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
const timeFormatter = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

export const formatDate = (date: Date | string): string => dateFormatter.format(new Date(date));
export const formatLongDate = (date: Date | string): string => longDateFormatter.format(new Date(date));
export const formatMonth = (date: Date): string => monthFormatter.format(date);
export const formatTime = (date: Date | string): string => timeFormatter.format(new Date(date));
export const formatTimeRange = (start: Date | string, end: Date | string): string =>
  `${formatTime(start)} – ${formatTime(end)}`;

export const browserTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;
