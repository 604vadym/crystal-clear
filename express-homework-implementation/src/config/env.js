import "dotenv/config";

function getString(name, defaultValue) {
    const value = process.env[name];

    if (value === undefined || value.trim() === "") {
        return defaultValue;
    }

    return value.trim();
}

function getInteger(name, defaultValue, min, max) {
    const rawValue = getString(name, String(defaultValue));
    const value = Number(rawValue);

    if (
        !Number.isSafeInteger(value) ||
        value < min ||
        value > max
    ) {
        throw new Error(
            `Invalid environment variable ${name}: expected an integer between ${min} and ${max}.`,
        );
    }

    return value;
}

function getBoolean(name, defaultValue) {
    const rawValue = getString(
        name,
        String(defaultValue),
    ).toLowerCase();

    if (rawValue === "true") return true;
    if (rawValue === "false") return false;

    throw new Error(
        `Invalid environment variable ${name}: expected true or false.`,
    );
}

function getEnum(name, defaultValue, allowedValues) {
    const value = getString(name, defaultValue).toLowerCase();

    if (!allowedValues.includes(value)) {
        throw new Error(
            `Invalid environment variable ${name}: expected one of ${allowedValues.join(", ")}.`,
        );
    }

    return value;
}

function getJwtSecret() {
    const secret = getString("JWT_SECRET", "");

    if (!secret) {
        throw new Error(
            "JWT_SECRET is required. Generate a cryptographically secure secret and add it to .env.",
        );
    }

    const decoded = Buffer.from(secret, "base64");

    if (
        decoded.length < 64 ||
        decoded.toString("base64") !== secret
    ) {
        throw new Error(
            "JWT_SECRET must be a valid Base64-encoded value containing at least 64 random bytes.",
        );
    }

    return secret;
}

function getJwtExpiration() {
    const value = getString("JWT_ACCESS_TOKEN_TTL", "30m");

    if (!/^[1-9]\d*[smhd]$/.test(value)) {
        throw new Error(
            "JWT_ACCESS_TOKEN_TTL must be a positive duration, for example 15m, 1h or 1d.",
        );
    }

    return value;
}

const nodeEnv = getEnum("NODE_ENV", "development", [
    "development",
    "test",
    "production",
]);

const cookieSameSite = getEnum("COOKIE_SAME_SITE", "lax", [
    "strict",
    "lax",
    "none",
]);

const cookieSecure = getBoolean(
    "COOKIE_SECURE",
    nodeEnv === "production",
);

if (nodeEnv === "production" && !cookieSecure) {
    throw new Error("COOKIE_SECURE must be true in production.");
}

if (cookieSameSite === "none" && !cookieSecure) {
    throw new Error(
        "COOKIE_SECURE must be true when COOKIE_SAME_SITE is none.",
    );
}

const trustProxy = getInteger("TRUST_PROXY", 0, 0, 10);

export const config = Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === "production",
    isTest: nodeEnv === "test",

    port: getInteger("PORT", 3000, 1, 65535),

    trustProxy,

    jwt: Object.freeze({
        secret: getJwtSecret(),
        algorithm: "HS512",
        expiresIn: getJwtExpiration(),
        issuer: getString("JWT_ISSUER", "express-hw03"),
        audience: getString("JWT_AUDIENCE", "express-hw03-client"),
    }),

    cookies: Object.freeze({
        secure: cookieSecure,
        sameSite: cookieSameSite,
    }),

    auth: Object.freeze({
        loginWindowMs: getInteger(
            "AUTH_LOGIN_WINDOW_MS",
            900000,
            1000,
            86400000,
        ),
        loginMaxAttempts: getInteger(
            "AUTH_LOGIN_MAX_ATTEMPTS",
            10,
            1,
            100,
        ),
    }),
});