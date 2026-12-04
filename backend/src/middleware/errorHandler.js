const { AppError } = require("../utils/errors");

function notFoundHandler(req, res) {
    res.status(404).json({
        error: `Route not found: ${req.method} ${req.originalUrl}`,
        code: "ROUTE_NOT_FOUND"
    });
}

function errorHandler(nodeEnv = "development") {
    return (err, req, res, next) => {
        if (res.headersSent) {
            return next(err);
        }

        if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
            return res.status(400).json({
                error: "Malformed JSON request body",
                code: "INVALID_JSON"
            });
        }

        if (err instanceof AppError) {
            const body = {
                error: err.message,
                code: err.code
            };
            if (err.details) {
                body.details = err.details;
            }
            return res.status(err.statusCode).json(body);
        }

        if (err.name === "ValidationError" && err.errors) {
            const details = Object.values(err.errors).map((item) => ({
                field: item.path,
                message: item.message
            }));
            return res.status(400).json({
                error: "Validation failed",
                code: "VALIDATION_ERROR",
                details
            });
        }

        if (err.name === "CastError") {
            return res.status(400).json({
                error: `Invalid ${err.path || "identifier"} format`,
                code: "BAD_REQUEST"
            });
        }

        console.error("[error]", err);
        const message =
            nodeEnv === "production"
                ? "Internal server error"
                : err.message || "Internal server error";

        return res.status(500).json({
            error: message,
            code: "INTERNAL_ERROR"
        });
    };
}

module.exports = {
    notFoundHandler,
    errorHandler
};
