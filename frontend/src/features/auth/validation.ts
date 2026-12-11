import * as Yup from 'yup';

// Mirrors the API's Joi rules so most mistakes are caught before a request is sent.
const email = Yup.string().trim().email('Enter a valid email address.').max(254).required('Email is required.');

export const loginSchema = Yup.object({
  email,
  password: Yup.string().max(72, 'Password must be at most 72 characters.').required('Password is required.'),
});

export const registerSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(60, 'Name must be at most 60 characters.')
    .required('Name is required.'),
  email,
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password must be at most 72 characters.')
    .matches(/[A-Za-z]/, 'Password must contain at least one letter.')
    .matches(/\d/, 'Password must contain at least one number.')
    .required('Password is required.'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords do not match.')
    .required('Please confirm your password.'),
});
