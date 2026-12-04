import { HttpError } from "../utils/http-error.js";

export function requireSameOrigin(req, res, next) {
    const origin = req.get("origin");
    const fetchSite = req.get("sec-fetch-site");

    if (fetchSite === "cross-site") {
        return next(new HttpError(403, "Cross-site requests are not allowed."));
    }

    if (!origin) {
        return next(new HttpError(403, "Origin header is required."));
    }

    let parsedOrigin;
    let expectedOrigin;

    try {
        parsedOrigin = new URL(origin);
        expectedOrigin = new URL(`${req.protocol}://${req.get("host")}`).origin;
    } catch {
        return next(new HttpError(403, "Invalid request origin."));
    }

    const isValidOrigin =
        ["http:", "https:"].includes(parsedOrigin.protocol) &&
        !parsedOrigin.username &&
        !parsedOrigin.password &&
        parsedOrigin.pathname === "/" &&
        !parsedOrigin.search &&
        !parsedOrigin.hash;

    if (!isValidOrigin || parsedOrigin.origin !== expectedOrigin) {
        return next(new HttpError(403, "Cross-origin request rejected."));
    }

    return next();
}
