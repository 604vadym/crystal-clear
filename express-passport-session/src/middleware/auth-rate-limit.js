import { rateLimit } from "express-rate-limit";

import { config } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

function createAuthRateLimit(
  message,
  {
    windowMs = config.auth.loginWindowMs,
    limit = config.auth.loginMaxAttempts,
    skipSuccessfulRequests = true,
  } = {},
) {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    skipSuccessfulRequests,

    handler(req, res, next) {
      next(new HttpError(429, message));
    },
  });
}

export const loginRateLimit = createAuthRateLimit(
  "Too many login attempts. Please try again later.",
);

export const registrationRateLimit = createAuthRateLimit(
  "Too many registration attempts. Please try again later.",
);

export const passwordResetRequestRateLimit = createAuthRateLimit(
  "Too many password reset requests. Please try again later.",
  {
    windowMs: config.auth.passwordResetWindowMs,
    limit: config.auth.passwordResetRequestMaxAttempts,
    skipSuccessfulRequests: false,
  },
);

export const passwordResetRateLimit = createAuthRateLimit(
  "Too many password reset attempts. Please try again later.",
  {
    windowMs: config.auth.passwordResetWindowMs,
    limit: config.auth.passwordResetMaxAttempts,
    skipSuccessfulRequests: false,
  },
);
