import { app } from "./app.js";
import { config } from "./config/env.js";

const server = app.listen(config.port, () => {
    console.info(
        `Server is running in ${config.nodeEnv} mode on port ${config.port}.`,
    );
});

function shutdown(signal) {
    console.info(`${signal} received. Shutting down server...`);

    server.close((error) => {
        if (error) {
            console.error("Server shutdown failed:", error);
            process.exitCode = 1;
            return;
        }

        console.info("Server closed successfully.");
    });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

export { server };