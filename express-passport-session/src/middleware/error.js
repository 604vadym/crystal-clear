
import {
    HttpError,
    getErrorStatusCode,
} from "../utils/http-error.js";
import { config } from "../config/env.js";
import {
    ALLOWED_THEMES,
    THEME_COOKIE_NAME,
} from "../config/security.js";
import { acceptsHtml } from "../utils/accepts-html.js";

function getSafeTheme(theme) {
    return ALLOWED_THEMES.includes(theme) ? theme : "light";
}

export function notFoundHandler(req, res, next) {
    next(
        new HttpError(
            404,
            `Route not found: ${req.method} ${req.path}`,
        ),
    );
}

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    const statusCode = getErrorStatusCode(err);

    const isOperationalError =
        err instanceof HttpError || statusCode < 500;

    const message =
        statusCode >= 500
            ? "An unexpected server error occurred."
            : err.message;

    const errorLog = {
        timestamp: new Date().toISOString(),
        requestId: req.requestId ?? null,
        method: req.method,
        path: req.path,
        statusCode,
        message:
            statusCode >= 500
                ? "Internal server error"
                : err.message,
    };

    if (statusCode >= 500) {
        console.error(
            JSON.stringify({
                ...errorLog,
                stack: config.isProduction ? undefined : err.stack,
            }),
        );
    } else if (!isOperationalError) {
        console.warn(JSON.stringify(errorLog));
    }

    const theme = getSafeTheme(
        req.cookies?.[THEME_COOKIE_NAME],
    );

    if (acceptsHtml(req)) {
        return res.status(statusCode).render("ejs/error.ejs", {
            statusCode,
            message,
            requestId: req.requestId ?? null,
            theme,
            isAuth: Boolean(res.locals.isAuth),
        });
    }

    return res.status(statusCode).json({
        error: {
            statusCode,
            message,
            requestId: req.requestId ?? null,
        },
    });
}
