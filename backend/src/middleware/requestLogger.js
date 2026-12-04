function requestLogger(enabled = true) {
    return (req, res, next) => {
        if (!enabled) return next();

        const startedAt = process.hrtime.bigint();
        res.on("finish", () => {
            const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
            console.log(
                `[http] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${elapsedMs.toFixed(1)}ms)`
            );
        });
        next();
    };
}

module.exports = {
    requestLogger
};
