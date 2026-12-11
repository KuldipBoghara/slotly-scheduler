import Joi from 'joi';
import { MAX_SLOT_RANGE_DAYS } from '../../common/constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export const slotsQuerySchema = Joi.object({
  from: Joi.date().iso().required().messages({
    'date.base': '"from" must be a valid date.',
    'date.format': '"from" must be an ISO 8601 date.',
    'any.required': '"from" is required.',
  }),
  to: Joi.date().iso().greater(Joi.ref('from')).required().messages({
    'date.base': '"to" must be a valid date.',
    'date.format': '"to" must be an ISO 8601 date.',
    'date.greater': '"to" must be after "from".',
    'any.required': '"to" is required.',
  }),
})
  .custom((value: { from: Date; to: Date }, helpers) =>
    value.to.getTime() - value.from.getTime() > MAX_SLOT_RANGE_DAYS * DAY_MS ? helpers.error('range.tooWide') : value,
  )
  .messages({ 'range.tooWide': `The date range cannot exceed ${MAX_SLOT_RANGE_DAYS} days.` });

export const createBookingSchema = Joi.object({
  startAt: Joi.date().iso().greater('now').required().messages({
    'date.base': 'Selected time must be a valid date.',
    'date.format': 'Selected time must be an ISO 8601 date.',
    'date.greater': 'This time has already passed. Please choose another slot.',
    'any.required': 'Please select a time slot.',
  }),
  name: Joi.string().trim().min(2).max(60).required().messages({
    'string.empty': 'Name is required.',
    'string.min': 'Name must be at least 2 characters.',
    'string.max': 'Name must be at most 60 characters.',
    'any.required': 'Name is required.',
  }),
  // Digits with optional leading +, spaces, dashes and brackets; 7–15 digits (E.164 maximum).
  phone: Joi.string()
    .trim()
    .max(20)
    .pattern(/^\+?[\d\s()-]+$/)
    .custom((value: string, helpers) => {
      const digits = value.replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15 ? value : helpers.error('string.pattern.base');
    })
    .required()
    .messages({
      'string.empty': 'Phone number is required.',
      'string.max': 'Enter a valid phone number.',
      'string.pattern.base': 'Enter a valid phone number.',
      'any.required': 'Phone number is required.',
    }),
});

export const listBookingsQuerySchema = Joi.object({
  scope: Joi.string().valid('upcoming', 'past').default('upcoming'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});
