/** Every bookable slot is this long; availability windows are split into slots of this size. */
export const SLOT_DURATION_MINUTES = 30;
export const SLOT_DURATION_MS = SLOT_DURATION_MINUTES * 60 * 1000;

/** Longest single availability window (one day). */
export const MAX_AVAILABILITY_WINDOW_MS = 24 * 60 * 60 * 1000;

/** Widest range the public slot endpoint serves in one call (a calendar month view needs ~31 days). */
export const MAX_SLOT_RANGE_DAYS = 62;
