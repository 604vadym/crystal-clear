import {
    clearJwtCookieOptions,
    JWT_COOKIE_NAME,
} from "../config/security.js";

export function postLogoutHandler(req, res) {
    res.clearCookie(
        JWT_COOKIE_NAME,
        clearJwtCookieOptions,
    );

    res.redirect(303, "/");
}