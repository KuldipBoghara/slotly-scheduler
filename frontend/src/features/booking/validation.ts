import * as Yup from 'yup';

// Mirrors the API's Joi rules for visitor details.
export const visitorDetailsSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(60, 'Name must be at most 60 characters.')
    .required('Name is required.'),
  phone: Yup.string()
    .trim()
    .max(20, 'Enter a valid phone number.')
    .matches(/^\+?[\d\s()-]+$/, 'Enter a valid phone number.')
    .test('digit-count', 'Enter a valid phone number.', (value) => {
      const digits = (value ?? '').replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15;
    })
    .required('Phone number is required.'),
});
