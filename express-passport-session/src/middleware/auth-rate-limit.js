import { rateLimit } from "express-rate-limit";
import { config } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

function createAuthRateLimit(message) {
    return rateLimit({
        windowMs: config.auth.loginWindowMs,
        limit: config.auth.loginMaxAttempts,

        standardHeaders: "draft-8",
        legacyHeaders: false,

        skipSuccessfulRequests: true,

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