import { HttpError } from "../utils/http-error.js";

export function requireAuth(req, res, next) {
    if (!req.isAuthenticated()) {
        return next(new HttpError(401, "Authentication is required."));
    }

    return next();
}
