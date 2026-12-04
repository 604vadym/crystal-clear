
import { HttpError } from "../utils/http-error.js";

function parseBasicAuthorization(authHeader) {
    if (typeof authHeader !== "string") {
        return null;
    }

    const parts = authHeader.trim().split(/\s+/);

    if (parts.length !== 2 || !parts[0] || !parts[1]) {
        return null;
    }

    return {
        type: parts[0],
        role: parts[1],
    };
}

function demoArticleAccess({ required = false } = {}) {
    return function articleAccessMiddleware(req, res, next) {
        if (!required) {
            req.demoArticleAccess = Object.freeze({
                mode: "demo",
                allowed: true,
            });

            return next();
        }

        const method = req.method;

        if (!["POST", "PUT", "DELETE"].includes(method)) {
            return next();
        }

        const authorization = parseBasicAuthorization(
            req.headers.authorization,
        );

        if (!authorization) {
            return next(
                new HttpError(
                    403,
                    "Доступ заборонено: необхідні облікові дані у форматі Basic.",
                ),
            );
        }

        if (authorization.type.toLowerCase() !== "basic") {
            return next(
                new HttpError(
                    403,
                    "Доступ заборонено: некоректний формат авторизації.",
                ),
            );
        }

        if (method === "DELETE" && authorization.role !== "admin") {
            return next(
                new HttpError(
                    403,
                    "Доступ заборонено: потрібні права адміністратора.",
                ),
            );
        }

        req.demoArticleAccess = Object.freeze({
            mode: "strict",
            allowed: true,
            role: authorization.role,
        });

        return next();
    };
}

export { demoArticleAccess };