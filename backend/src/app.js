const express = require("express");
const cors = require("cors");
const { createApiRouter } = require("./routes");
const { requestLogger } = require("./middleware/requestLogger");
const { securityHeaders, createRateLimiter } = require("./middleware/security");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

function createApp({
    config,
    repositories,
    getDbStatus,
    enableLogging = config.nodeEnv !== "test",
    enableRateLimit = config.nodeEnv !== "test"
}) {
    const app = express();

    app.disable("x-powered-by");
    app.use(securityHeaders());
    app.use(
        cors({
            origin: config.corsOrigin,
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            allowedHeaders: ["Content-Type", "Authorization"]
        })
    );
    app.use(express.json({ limit: "100kb" }));
    app.use(requestLogger(enableLogging));

    if (enableRateLimit) {
        app.use(
            "/api",
            createRateLimiter({
                max: config.rateLimitMax,
                windowMs: config.rateLimitWindowMs
            })
        );
    }

    const { apiRouter, healthController } = createApiRouter({
        repositories,
        getDbStatus
    });

    app.get("/", healthController.root);
    app.use("/api", apiRouter);

    app.use(notFoundHandler);
    app.use(errorHandler(config.nodeEnv));

    return app;
}

module.exports = {
    createApp
};
