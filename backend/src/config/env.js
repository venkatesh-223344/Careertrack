const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({
    path: path.resolve(__dirname, "../../.env"),
    quiet: true
});

function parsePort(value, fallback = 5000) {
    if (value === undefined || value === "") return fallback;
    const parsed = Number.parseInt(value, 10);
    if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
        return fallback;
    }
    return parsed;
}

function parseCorsOrigin(value) {
    if (!value || value.trim() === "*") return "*";
    const list = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    return list.length === 1 ? list[0] : list;
}

const VALID_DRIVERS = new Set(["auto", "mongo", "local"]);

function getEnvConfig() {
    const rawDriver = (process.env.DB_DRIVER || "auto").trim().toLowerCase();
    const dbDriver = VALID_DRIVERS.has(rawDriver) ? rawDriver : "auto";

    return {
        nodeEnv: (process.env.NODE_ENV || "development").trim(),
        port: parsePort(process.env.PORT, 5000),
        mongoUri: (process.env.MONGO_URI || "").trim(),
        dbDriver,
        mongoConnectTimeoutMs: parsePort(process.env.MONGO_CONNECT_TIMEOUT_MS, 4000),
        corsOrigin: parseCorsOrigin(process.env.CORS_ORIGIN),
        dataFilePath: process.env.DATA_FILE
            ? path.resolve(process.env.DATA_FILE)
            : path.resolve(__dirname, "../../data/careertrack.json"),
        rateLimitMax: parsePort(process.env.RATE_LIMIT_MAX, 300),
        rateLimitWindowMs: parsePort(process.env.RATE_LIMIT_WINDOW_MS, 60000)
    };
}

module.exports = {
    getEnvConfig
};
