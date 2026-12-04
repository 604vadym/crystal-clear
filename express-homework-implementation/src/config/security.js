import { config } from "./env.js";

export const JWT_COOKIE_NAME = "token";
export const THEME_COOKIE_NAME = "theme";

export const ALLOWED_THEMES = Object.freeze([
    "light",
    "dark",
]);

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function durationToMilliseconds(duration) {
    const match = duration.match(/^([1-9]\d*)([smhd])$/);

    if (!match) {
        throw new Error("Invalid JWT expiration duration.");
    }

    const amount = Number(match[1]);
    const unit = match[2];

    const multipliers = {
        s: 1000,
        m: 60 * 1000,
        h: 60 * 60 * 1000,
        d: ONE_DAY_MS,
    };

    const milliseconds = amount * multipliers[unit];

    if (!Number.isSafeInteger(milliseconds)) {
        throw new Error(
            "JWT expiration duration exceeds the supported range.",
        );
    }

    return milliseconds;
}

const commonCookieOptions = Object.freeze({
    secure: config.cookies.secure,
    sameSite: config.cookies.sameSite,
    path: "/",
});

export const jwtCookieOptions = Object.freeze({
    ...commonCookieOptions,
    httpOnly: true,
    maxAge: durationToMilliseconds(config.jwt.expiresIn),
});

export const clearJwtCookieOptions = Object.freeze({
    ...commonCookieOptions,
    httpOnly: true,
});

export const themeCookieOptions = Object.freeze({
    ...commonCookieOptions,
    httpOnly: true,
    maxAge: 30 * ONE_DAY_MS,
});

export const clearThemeCookieOptions = Object.freeze({
    ...commonCookieOptions,
    httpOnly: true,
});