import {
    clearSessionCookieOptions,
    SESSION_COOKIE_NAME,
} from "../config/security.js";

export function postLogoutHandler(req, res, next) {
    req.logout((logoutError) => {
        if (logoutError) {
            return next(logoutError);
        }

        req.session.destroy((destroyError) => {
            if (destroyError) {
                return next(destroyError);
            }

            res.clearCookie(SESSION_COOKIE_NAME, clearSessionCookieOptions);

            return res.redirect(303, "/");
        });
    });
}
