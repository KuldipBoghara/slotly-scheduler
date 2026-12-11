import * as Yup from 'yup';
import { SLOT_DURATION_MINUTES, combineDateAndTime, minutesBetween, todayKey } from '@/lib/date';

export interface AvailabilityFormValues {
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

export const availabilitySchema = Yup.object({
  date: Yup.string()
    .required('Select a date.')
    .test('not-past', 'Date cannot be in the past.', (value) => !value || value >= todayKey()),
  startTime: Yup.string()
    .required('Select a start time.')
    .test('future', 'Start time has already passed.', function (value) {
      const { date } = this.parent as AvailabilityFormValues;
      return !value || !date || combineDateAndTime(date, value) > new Date();
    }),
  endTime: Yup.string()
    .required('Select an end time.')
    .test('after-start', 'End time must be after the start time.', function (value) {
      const { startTime } = this.parent as AvailabilityFormValues;
      return !value || !startTime || minutesBetween(startTime, value) > 0;
    })
    .test('min-length', `Allow at least ${SLOT_DURATION_MINUTES} minutes.`, function (value) {
      const { startTime } = this.parent as AvailabilityFormValues;
      const minutes = value && startTime ? minutesBetween(startTime, value) : SLOT_DURATION_MINUTES;
      return minutes <= 0 || minutes >= SLOT_DURATION_MINUTES;
    }),
});
