import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

const JWT_OPTIONS = Object.freeze({
    algorithm: config.jwt.algorithm,
    expiresIn: config.jwt.expiresIn,
    issuer: config.jwt.issuer,
    audience: config.jwt.audience,
});

export function createAccessToken(account) {
    if (
        !account ||
        typeof account.id !== "string" ||
        account.id.length === 0 ||
        typeof account.username !== "string" ||
        account.username.length === 0
    ) {
        throw new TypeError("Invalid account supplied for JWT creation.");
    }

    return jwt.sign(
        {
            username: account.username,
        },
        config.jwt.secret,
        {
            ...JWT_OPTIONS,
            subject: account.id,
        },
    );
}

export function verifyAccessToken(token) {
    if (typeof token !== "string" || token.length === 0) {
        throw new jwt.JsonWebTokenError("Invalid JWT token.");
    }

    const payload = jwt.verify(
        token,
        config.jwt.secret,
        {
            algorithms: [config.jwt.algorithm],
            issuer: config.jwt.issuer,
            audience: config.jwt.audience,
        },
    );

    if (
        !payload ||
        typeof payload !== "object" ||
        typeof payload.sub !== "string" ||
        payload.sub.length === 0 ||
        typeof payload.username !== "string" ||
        payload.username.length === 0 ||
        !Number.isSafeInteger(payload.iat) ||
        !Number.isSafeInteger(payload.exp) ||
        payload.exp <= payload.iat
    ) {
        throw new jwt.JsonWebTokenError("Invalid JWT payload.");
    }

    return Object.freeze({
        accountId: payload.sub,
        username: payload.username,
        issuedAt: payload.iat,
        expiresAt: payload.exp,
    });
}