
import * as Joi from 'joi';

export const environmentValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),

  PORT: Joi.number().port().default(3000),

  CORS_ORIGIN: Joi.string().default('http://localhost:4200'),

  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgresql', 'postgres'] })
    .required(),

  AUTH_ACCESS_TOKEN_SECRET: Joi.string()
    .hex()
    .length(128)
    .required(),

  AUTH_ACCESS_TOKEN_TTL: Joi.string()
    .pattern(/^[1-9]\d*m$/)
    .default('15m'),

  AUTH_REFRESH_TOKEN_TTL_DAYS: Joi.number()
    .integer()
    .min(1)
    .max(30)
    .default(7),

  AUTH_REFRESH_COOKIE_NAME: Joi.string()
    .pattern(/^[A-Za-z0-9_-]+$/)
    .min(3)
    .max(50)
    .default('ee_refresh'),
});
