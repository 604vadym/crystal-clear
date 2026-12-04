import { HttpError } from "./http-error.js";

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 30;

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;

const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const USERNAME_PATTERN = /^[a-zA-Z0-9_.-]+$/;

export function normalizeUsername(value) {
    if (typeof value !== "string") {
        throw new HttpError(400, "Username must be a string.");
    }

    return value.trim();
}

export function validateUsername(value) {
    const username = normalizeUsername(value);

    if (
        username.length < USERNAME_MIN_LENGTH ||
        username.length > USERNAME_MAX_LENGTH
    ) {
        throw new HttpError(
            400,
            `Username must contain between ${USERNAME_MIN_LENGTH} and ${USERNAME_MAX_LENGTH} characters.`,
        );
    }

    if (!USERNAME_PATTERN.test(username)) {
        throw new HttpError(
            400,
            "Username may contain only letters, numbers, dots, underscores and hyphens.",
        );
    }

    return username;
}

export function normalizeEmail(value) {
    if (typeof value !== "string") {
        throw new HttpError(400, "Email must be a string.");
    }

    return value.trim().toLowerCase();
}

export function validateEmail(value) {
    const email = normalizeEmail(value);

    if (
        email.length === 0 ||
        email.length > EMAIL_MAX_LENGTH ||
        !EMAIL_PATTERN.test(email)
    ) {
        throw new HttpError(400, "Invalid email address.");
    }

    return email;
}

export function validatePassword(value, { registration = false } = {}) {
    if (typeof value !== "string") {
        throw new HttpError(400, "Password must be a string.");
    }

    if (value.length === 0 || value.length > PASSWORD_MAX_LENGTH) {
        throw new HttpError(
            400,
            `Password must contain between 1 and ${PASSWORD_MAX_LENGTH} characters.`,
        );
    }

    if (registration && value.length < PASSWORD_MIN_LENGTH) {
        throw new HttpError(
            400,
            `Password must contain at least ${PASSWORD_MIN_LENGTH} characters.`,
        );
    }

    return value;
}

function validateCredentialsBody(body) {
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
        throw new HttpError(400, "Request body must be an object.");
    }

    return body;
}

export function validateRegistrationCredentials(body) {
    const data = validateCredentialsBody(body);

    return Object.freeze({
        email: validateEmail(data.email),
        username: validateUsername(data.username),
        password: validatePassword(data.password, {
            registration: true,
        }),
    });
}

export function validateLoginCredentials(body) {
    const data = validateCredentialsBody(body);

    return Object.freeze({
        email: validateEmail(data.email),
        password: validatePassword(data.password),
    });
}

export function validateTheme(value) {
    if (value !== "light" && value !== "dark") {
        throw new HttpError(400, "Unsupported theme.");
    }

    return value;
}

export function validateResourceId(value) {
    if (typeof value !== "string" || value.length === 0 || value.length > 128) {
        throw new HttpError(400, "Invalid resource ID.");
    }

    return value;
}
