import { SLOT_DURATION_MS } from '../../common/constants.js';

export interface TimeWindow {
  startAt: Date;
  endAt: Date;
}

/**
 * Splits availability windows into fixed-length slots that start at each
 * window's start time, keeping only slots that fit entirely inside the
 * window, start within [from, to) and are not already booked.
 *
 * @param bookedStartTimes epoch milliseconds of booked slot starts
 */
export const generateSlots = (
  windows: TimeWindow[],
  bookedStartTimes: ReadonlySet<number>,
  from: Date,
  to: Date,
): TimeWindow[] => {
  const slots: TimeWindow[] = [];

  for (const window of windows) {
    const windowEnd = window.endAt.getTime();

    for (let start = window.startAt.getTime(); start + SLOT_DURATION_MS <= windowEnd; start += SLOT_DURATION_MS) {
      if (start < from.getTime() || start >= to.getTime() || bookedStartTimes.has(start)) continue;
      slots.push({ startAt: new Date(start), endAt: new Date(start + SLOT_DURATION_MS) });
    }
  }

  return slots.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
};

/** True when `startAt` is the start of a slot inside `window`. */
export const isSlotStart = (window: TimeWindow, startAt: Date): boolean => {
  const offset = startAt.getTime() - window.startAt.getTime();
  return offset >= 0 && offset % SLOT_DURATION_MS === 0 && startAt.getTime() + SLOT_DURATION_MS <= window.endAt.getTime();
};
