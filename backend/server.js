const { getEnvConfig } = require("./src/config/env");
const { initDatabase } = require("./src/config/database");
const { createApp } = require("./src/app");

async function startServer() {
    const config = getEnvConfig();
    const db = await initDatabase(config);
    const app = createApp({
        config,
        repositories: db.repositories,
        getDbStatus: db.getStatus
    });

    const server = app.listen(config.port, () => {
        const status = db.getStatus();
        console.log(
            `[server] CareerTrack Backend listening on http://localhost:${config.port} (env=${config.nodeEnv}, db=${status.driver})`
        );
    });

    server.on("error", (error) => {
        if (error.code === "EADDRINUSE") {
            console.error(
                `[server] Port ${config.port} is already in use. Set PORT in .env or stop the conflicting process.`
            );
        } else {
            console.error("[server] HTTP server error:", error);
        }
        process.exit(1);
    });

    let shuttingDown = false;
    const shutdown = async (signal) => {
        if (shuttingDown) return;
        shuttingDown = true;
        console.log(`[server] Received ${signal}. Shutting down gracefully...`);

        server.close(async (closeErr) => {
            if (closeErr) {
                console.error("[server] Error closing HTTP server:", closeErr);
            }
            try {
                await db.disconnect();
            } catch (dbErr) {
                console.error("[database] Error disconnecting:", dbErr);
            }
            process.exit(closeErr ? 1 : 0);
        });

        setTimeout(() => {
            console.error("[server] Forced shutdown after timeout.");
            process.exit(1);
        }, 5000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
    console.error("[server] Failed to start CareerTrack Backend:", error);
    process.exit(1);
});
