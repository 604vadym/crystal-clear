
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
        credentials: parts[1],
    };
}

function demoAuth(req, res, next) {
    // Демонстрационный middleware:
    // только фиксирует наличие Authorization, не проверяя credentials.
    req.demoAuth = Object.freeze({
        authorizationProvided:
            typeof req.headers.authorization === "string",
    });

    next();
}

function strictAuth({ required = false } = {}) {
    return function strictAuthenticationMiddleware(req, res, next) {
        if (!required) {
            return next();
        }

        const authorization = parseBasicAuthorization(
            req.headers.authorization,
        );

        if (!authorization) {
            return next(
                new HttpError(
                    401,
                    "Неавторизовано: облікові дані не надано або мають некоректний формат.",
                ),
            );
        }

        if (authorization.type.toLowerCase() !== "basic") {
            return next(
                new HttpError(
                    401,
                    "Неавторизовано: підтримується лише Basic авторизація.",
                ),
            );
        }

        req.demoAuth = Object.freeze({
            authorizationProvided: true,
            scheme: "Basic",
        });

        return next();
    };
}

export { demoAuth, strictAuth };