export class HttpError extends Error {
    constructor(statusCode, message, options = {}) {
        super(message, options);

        this.name = "HttpError";
        this.statusCode = statusCode;
        this.expose = statusCode < 500;
    }
}

export function createHttpError(statusCode, message, options = {}) {
    return new HttpError(statusCode, message, options);
}

export function getErrorStatusCode(error) {
    const statusCode = error.statusCode ?? error.status;

    if (
        Number.isInteger(statusCode) &&
        statusCode >= 400 &&
        statusCode <= 599
    ) {
        return statusCode;
    }

    return 500;
}