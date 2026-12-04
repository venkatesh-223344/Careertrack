const mongoose = require("mongoose");
const { FileStore } = require("../repositories/fileStore");
const { createSkillRepository } = require("../repositories/skillRepository");
const { createProjectRepository } = require("../repositories/projectRepository");

async function initDatabase(config) {
    const fileStore = new FileStore(config.dataFilePath);
    let activeMode = "local";
    let mongoError = null;

    const shouldTryMongo =
        config.dbDriver !== "local" && Boolean(config.mongoUri);

    if (shouldTryMongo) {
        try {
            await mongoose.connect(config.mongoUri, {
                serverSelectionTimeoutMS: config.mongoConnectTimeoutMs
            });
            activeMode = "mongo";
            console.log("[database] Connected to MongoDB.");
        } catch (error) {
            mongoError = error.message;
            if (config.dbDriver === "mongo") {
                throw new Error(`MongoDB connection failed (DB_DRIVER=mongo): ${error.message}`);
            }
            console.warn(
                `[database] MongoDB unavailable (${error.message}). Falling back to persistent local store at ${config.dataFilePath}.`
            );
        }
    } else {
        console.log(`[database] Using persistent local store at ${config.dataFilePath}.`);
    }

    if (activeMode === "local") {
        await fileStore.init();
    }

    const getMode = () => {
        if (activeMode === "mongo" && mongoose.connection.readyState === 1) {
            return "mongo";
        }
        return activeMode;
    };

    const getStatus = () => ({
        driver: getMode(),
        connected:
            getMode() === "mongo"
                ? mongoose.connection.readyState === 1
                : fileStore.initialized,
        fallbackActive: activeMode === "local" && Boolean(mongoError),
        ...(mongoError ? { mongoFallbackReason: mongoError } : {})
    });

    const disconnect = async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    };

    const repositories = {
        skills: createSkillRepository({ getMode, fileStore }),
        projects: createProjectRepository({ getMode, fileStore })
    };

    return {
        repositories,
        getStatus,
        disconnect
    };
}

module.exports = {
    initDatabase
};
