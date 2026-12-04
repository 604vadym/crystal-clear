
import { verifyAccessToken } from "../services/jwt-service.js";
import { authService } from "../services/auth-service.js";
import {
    clearJwtCookieOptions,
    JWT_COOKIE_NAME,
    ALLOWED_THEMES,
    THEME_COOKIE_NAME,
} from "../config/security.js";

export function optionalAuth(service = authService) {
    return function optionalAuthenticationMiddleware(req, res, next) {
        const requestedTheme =
            req.cookies?.[THEME_COOKIE_NAME];

        res.locals.theme = ALLOWED_THEMES.includes(requestedTheme)
            ? requestedTheme
            : "light";

        res.locals.authenticatedUser = null;
        res.locals.isAuth = false;

        const token = req.cookies?.[JWT_COOKIE_NAME];

        if (!token) {
            return next();
        }

        let payload;

        try {
            payload = verifyAccessToken(token);
        } catch {
            res.clearCookie(
                JWT_COOKIE_NAME,
                clearJwtCookieOptions,
            );

            return next();
        }

        const account = service.findAccountById(payload.accountId);

        if (!account) {
            res.clearCookie(
                JWT_COOKIE_NAME,
                clearJwtCookieOptions,
            );

            return next();
        }

        req.auth = Object.freeze({
            accountId: account.id,
            username: account.username,
        });

        res.locals.authenticatedUser = req.auth;
        res.locals.isAuth = true;

        return next();
    };
}