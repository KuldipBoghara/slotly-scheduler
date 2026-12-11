import Joi from 'joi';
import { MAX_AVAILABILITY_WINDOW_MS, SLOT_DURATION_MINUTES, SLOT_DURATION_MS } from '../../common/constants.js';

export const createAvailabilitySchema = Joi.object({
  startAt: Joi.date().iso().greater('now').required().messages({
    'date.base': 'Start time must be a valid date.',
    'date.format': 'Start time must be an ISO 8601 date.',
    'date.greater': 'Start time must be in the future.',
    'any.required': 'Start time is required.',
  }),
  endAt: Joi.date().iso().greater(Joi.ref('startAt')).required().messages({
    'date.base': 'End time must be a valid date.',
    'date.format': 'End time must be an ISO 8601 date.',
    'date.greater': 'End time must be after the start time.',
    'any.required': 'End time is required.',
  }),
})
  .custom((value: { startAt: Date; endAt: Date }, helpers) => {
    const duration = value.endAt.getTime() - value.startAt.getTime();
    if (duration < SLOT_DURATION_MS) return helpers.error('availability.tooShort');
    if (duration > MAX_AVAILABILITY_WINDOW_MS) return helpers.error('availability.tooLong');
    return value;
  })
  .messages({
    'availability.tooShort': `Availability must be at least ${SLOT_DURATION_MINUTES} minutes long.`,
    'availability.tooLong': 'Availability cannot be longer than one day.',
  });
