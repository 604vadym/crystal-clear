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

    if (!Number.isSafeInteger(value) || value < min || value > max) {
        throw new Error(
            `Invalid environment variable ${name}: expected an integer between ${min} and ${max}.`,
        );
    }

    return value;
}

function getBoolean(name, defaultValue) {
    const rawValue = getString(name, String(defaultValue)).toLowerCase();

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

function getSessionSecret() {
    const secret = getString("SESSION_SECRET", "");

    if (!secret) {
        throw new Error(
            "SESSION_SECRET is required. Generate a cryptographically secure secret and add it to .env.",
        );
    }

    const decoded = Buffer.from(secret, "base64");

    if (decoded.length < 64 || decoded.toString("base64") !== secret) {
        throw new Error(
            "SESSION_SECRET must be a valid Base64-encoded value containing at least 64 random bytes.",
        );
    }

    return secret;
}

const nodeEnv = getEnum("NODE_ENV", "development", [
    "development",
    "test",
    "production",
]);

const appBaseUrl = getString(
    "APP_BASE_URL",
    nodeEnv === "production" ? "" : "http://localhost:3000",
);

if (!appBaseUrl) {
    throw new Error("APP_BASE_URL is required in production.");
}

let parsedAppBaseUrl;

try {
    parsedAppBaseUrl = new URL(appBaseUrl);
} catch {
    throw new Error("APP_BASE_URL must be a valid URL.");
}

if (
    !["http:", "https:"].includes(parsedAppBaseUrl.protocol) ||
    parsedAppBaseUrl.username ||
    parsedAppBaseUrl.password ||
    parsedAppBaseUrl.pathname !== "/" ||
    parsedAppBaseUrl.search ||
    parsedAppBaseUrl.hash
) {
    throw new Error("APP_BASE_URL must contain only an HTTP(S) origin.");
}

if (nodeEnv === "production" && parsedAppBaseUrl.protocol !== "https:") {
    throw new Error("APP_BASE_URL must use HTTPS in production.");
}

const cookieSameSite = getEnum("COOKIE_SAME_SITE", "lax", [
    "strict",
    "lax",
    "none",
]);

const cookieSecure = getBoolean("COOKIE_SECURE", nodeEnv === "production");

if (nodeEnv === "production" && !cookieSecure) {
    throw new Error("COOKIE_SECURE must be true in production.");
}

if (cookieSameSite === "none" && !cookieSecure) {
    throw new Error(
        "COOKIE_SECURE must be true when COOKIE_SAME_SITE is none.",
    );
}

const trustProxy = getInteger("TRUST_PROXY", 0, 0, 10);

const smtp = Object.freeze({
    host: getString("SMTP_HOST", ""),
    port: getInteger("SMTP_PORT", 587, 1, 65535),
    secure: getBoolean("SMTP_SECURE", false),
    user: getString("SMTP_USER", ""),
    password: getString("SMTP_PASSWORD", ""),
    from: getString("SMTP_FROM", ""),
});

const smtpConfigured = [smtp.host, smtp.user, smtp.password, smtp.from].some(
    Boolean,
);

if (smtpConfigured && (!smtp.host || !smtp.from)) {
    throw new Error(
        "SMTP_HOST and SMTP_FROM are required when SMTP is configured.",
    );
}

if (Boolean(smtp.user) !== Boolean(smtp.password)) {
    throw new Error("SMTP_USER and SMTP_PASSWORD must be configured together.");
}

const google = Object.freeze({
    clientId: getString("GOOGLE_CLIENT_ID", ""),
    clientSecret: getString("GOOGLE_CLIENT_SECRET", ""),
    callbackUrl: `${parsedAppBaseUrl.origin}/auth/google/callback`,
});

if (Boolean(google.clientId) !== Boolean(google.clientSecret)) {
    throw new Error(
        "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be configured together.",
    );
}

export const config = Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === "production",
    isTest: nodeEnv === "test",

    port: getInteger("PORT", 3000, 1, 65535),

    trustProxy,

    session: Object.freeze({
        secret: getSessionSecret(),
        maxAgeMs: getInteger("SESSION_MAX_AGE_MS", 86400000, 60000, 2592000000),
    }),

    cookies: Object.freeze({
        secure: cookieSecure,
        sameSite: cookieSameSite,
    }),

    app: Object.freeze({
        baseUrl: parsedAppBaseUrl.origin,
    }),

    auth: Object.freeze({
        loginWindowMs: getInteger(
            "AUTH_LOGIN_WINDOW_MS",
            900000,
            1000,
            86400000,
        ),
        loginMaxAttempts: getInteger("AUTH_LOGIN_MAX_ATTEMPTS", 10, 1, 100),
        passwordResetTokenTtlMs: getInteger(
            "PASSWORD_RESET_TOKEN_TTL_MS",
            900000,
            60000,
            3600000,
        ),
        passwordResetWindowMs: getInteger(
            "PASSWORD_RESET_WINDOW_MS",
            900000,
            1000,
            86400000,
        ),
        passwordResetRequestMaxAttempts: getInteger(
            "PASSWORD_RESET_REQUEST_MAX_ATTEMPTS",
            5,
            1,
            100,
        ),
        passwordResetMaxAttempts: getInteger(
            "PASSWORD_RESET_MAX_ATTEMPTS",
            10,
            1,
            100,
        ),
    }),

    google: Object.freeze({
        ...google,
        enabled: Boolean(google.clientId && google.clientSecret),
    }),

    mail: smtp,
});
