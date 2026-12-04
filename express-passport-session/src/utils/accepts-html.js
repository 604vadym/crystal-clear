
export function acceptsHtml(req) {
    const pathname = (req.originalUrl ?? req.path).split("?")[0];

    if (pathname === "/api" || pathname.startsWith("/api/")) {
        return false;
    }

    const acceptHeader = req.get("accept");

    if (typeof acceptHeader !== "string") {
        return false;
    }

    const explicitlyAcceptsHtml = acceptHeader
        .split(",")
        .some((mediaRange) => {
            const [mediaType, ...parameters] = mediaRange.split(";");

            if (mediaType.trim().toLowerCase() !== "text/html") {
                return false;
            }

            const qualityParameter = parameters.find((parameter) =>
                /^\s*q\s*=/i.test(parameter),
            );

            if (!qualityParameter) {
                return true;
            }

            const quality = Number(
                qualityParameter.split("=")[1],
            );

            return Number.isFinite(quality) && quality > 0;
        });

    return explicitlyAcceptsHtml && Boolean(req.accepts("html"));
}