import { ALLOWED_THEMES, THEME_COOKIE_NAME } from "../config/security.js";

export function optionalAuth() {
    return function optionalAuthenticationMiddleware(req, res, next) {
        const requestedTheme = req.cookies?.[THEME_COOKIE_NAME];

        res.locals.theme = ALLOWED_THEMES.includes(requestedTheme)
            ? requestedTheme
            : "light";

        const isAuthenticated = req.isAuthenticated();

        if (isAuthenticated && req.user) {
            req.auth = Object.freeze({
                accountId: req.user.id,
                username: req.user.username,
            });
        } else {
            req.auth = null;
        }

        res.locals.authenticatedUser = req.auth;
        res.locals.isAuth = isAuthenticated;

        return next();
    };
}
