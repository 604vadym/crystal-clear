import { config } from "./env.js";

export const SESSION_COOKIE_NAME = "connect.sid";
export const THEME_COOKIE_NAME = "theme";

export const ALLOWED_THEMES = Object.freeze(["light", "dark"]);

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const commonCookieOptions = Object.freeze({
    secure: config.cookies.secure,
    sameSite: config.cookies.sameSite,
    path: "/",
});

export const sessionCookieOptions = Object.freeze({
    ...commonCookieOptions,
    httpOnly: true,
    maxAge: config.session.maxAgeMs,
});

export const clearSessionCookieOptions = Object.freeze({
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
