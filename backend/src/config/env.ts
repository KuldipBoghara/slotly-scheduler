import 'dotenv/config';
import Joi from 'joi';

interface Env {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  MONGODB_URI: string;
  CORS_ORIGINS: string[];
  ACCESS_TOKEN_SECRET: string;
  REFRESH_TOKEN_SECRET: string;
  ACCESS_TOKEN_TTL: string;
  REFRESH_TOKEN_TTL_DAYS: number;
  COOKIE_SAME_SITE: 'lax' | 'strict' | 'none';
}

const schema = Joi.object<Env>({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(4000),
  MONGODB_URI: Joi.string().uri({ scheme: ['mongodb', 'mongodb+srv'] }).required(),
  CORS_ORIGINS: Joi.string()
    .required()
    .custom((value: string) => value.split(',').map((origin) => origin.trim()).filter(Boolean)),
  ACCESS_TOKEN_SECRET: Joi.string().min(32).required(),
  REFRESH_TOKEN_SECRET: Joi.string().min(32).invalid(Joi.ref('ACCESS_TOKEN_SECRET')).required().messages({
    'any.invalid': 'REFRESH_TOKEN_SECRET must differ from ACCESS_TOKEN_SECRET',
  }),
  ACCESS_TOKEN_TTL: Joi.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: Joi.number().integer().min(1).max(90).default(7),
  COOKIE_SAME_SITE: Joi.string().valid('lax', 'strict', 'none').default('lax'),
}).unknown(true);

const { value, error } = schema.validate(process.env, { abortEarly: false, convert: true });

if (error) {
  // Fail fast: the app must never boot with a missing or weak configuration.
  console.error(`Invalid environment configuration:\n- ${error.details.map((d) => d.message).join('\n- ')}`);
  process.exit(1);
}

export const env = Object.freeze({
  ...value,
  isProduction: value.NODE_ENV === 'production',
});
