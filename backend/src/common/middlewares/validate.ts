import type { RequestHandler } from 'express';
import type { ObjectSchema } from 'joi';
import { AppError } from '../errors/AppError.js';

type Schemas = Partial<Record<'body' | 'query' | 'params', ObjectSchema>>;

/**
 * Validates and normalises request parts against Joi schemas.
 * The sanitised values (converted types, unknown keys stripped) replace the
 * originals, so controllers only ever see validated input.
 */
export const validate =
  (schemas: Schemas): RequestHandler =>
  (req, _res, next) => {
    const errors: Record<string, string> = {};

    for (const part of ['params', 'query', 'body'] as const) {
      const schema = schemas[part];
      if (!schema) continue;

      const { value, error } = schema.validate(req[part] ?? {}, {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
      });

      if (error) {
        for (const detail of error.details) {
          const key = detail.path.join('.') || part;
          errors[key] ??= detail.message.replace(/"/g, '');
        }
        continue;
      }

      // Express 5 exposes req.query as a getter, so redefine instead of assigning.
      Object.defineProperty(req, part, { value, writable: true, enumerable: true, configurable: true });
    }

    if (Object.keys(errors).length) {
      return next(AppError.unprocessable(Object.values(errors)[0] ?? 'Invalid request.', errors));
    }
    next();
  };
