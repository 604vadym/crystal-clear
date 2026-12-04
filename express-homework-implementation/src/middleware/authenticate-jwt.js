import { verifyAccessToken } from "../services/jwt-service.js";
import { authService } from "../services/auth-service.js";
import { clearJwtCookieOptions, JWT_COOKIE_NAME } from "../config/security.js";
import { HttpError } from "../utils/http-error.js";

export function authenticateJWT(service = authService) {
    return function jwtAuthenticationMiddleware(req, res, next) {
        if (req.auth) {
            return next();
        }

        const token = req.cookies?.[JWT_COOKIE_NAME];

        if (!token) {
            return next(new HttpError(401, "Authentication is required."));
        }

        let payload;

        try {
            payload = verifyAccessToken(token);
        } catch {
            res.clearCookie(JWT_COOKIE_NAME, clearJwtCookieOptions);

            return next(
                new HttpError(401, "Invalid or expired authentication token."),
            );
        }

        const account = service.findAccountById(payload.accountId);

        if (!account) {
            res.clearCookie(JWT_COOKIE_NAME, clearJwtCookieOptions);

            return next(
                new HttpError(
                    401,
                    "Authentication session is no longer valid.",
                ),
            );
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
