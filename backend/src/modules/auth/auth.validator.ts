import Joi from 'joi';

const email = Joi.string().trim().lowercase().email().max(254).required().messages({
  'string.empty': 'Email is required.',
  'string.email': 'Enter a valid email address.',
  'any.required': 'Email is required.',
});

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    'string.empty': 'Name is required.',
    'string.min': 'Name must be at least 2 characters.',
    'string.max': 'Name must be at most 60 characters.',
    'any.required': 'Name is required.',
  }),
  email,
  password: Joi.string()
    .min(8)
    .max(72) // bcrypt ignores bytes beyond 72
    .pattern(/[A-Za-z]/, 'letter')
    .pattern(/\d/, 'number')
    .required()
    .messages({
      'string.empty': 'Password is required.',
      'string.min': 'Password must be at least 8 characters.',
      'string.max': 'Password must be at most 72 characters.',
      'string.pattern.name': 'Password must contain at least one {#name}.',
      'any.required': 'Password is required.',
    }),
});

export const loginSchema = Joi.object({
  email,
  password: Joi.string().max(72).required().messages({
    'string.empty': 'Password is required.',
    'any.required': 'Password is required.',
  }),
});
