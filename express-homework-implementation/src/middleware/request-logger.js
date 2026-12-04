import { randomUUID } from "node:crypto";

export function requestLogger(logger = console) {
    return function requestLoggingMiddleware(req, res, next) {
        const requestId = randomUUID();
        const startedAt = process.hrtime.bigint();

        req.requestId = requestId;

        res.setHeader("X-Request-ID", requestId);

        res.on("finish", () => {
            const finishedAt = process.hrtime.bigint();

            const durationMs =
                Number(finishedAt - startedAt) / 1_000_000;

            const entry = {
                timestamp: new Date().toISOString(),
                requestId,
                method: req.method,
                path: req.path,
                statusCode: res.statusCode,
                durationMs: Number(durationMs.toFixed(3)),
                remoteAddress: req.ip ?? null,
            };

            const logMethod =
                res.statusCode >= 500 ? "error" :
                res.statusCode >= 400 ? "warn" :
                "info";

            if (typeof logger[logMethod] === "function") {
                logger[logMethod](JSON.stringify(entry));
            }
        });

        next();
    };
}