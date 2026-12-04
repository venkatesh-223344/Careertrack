const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const INITIAL_DATA = {
    skills: [],
    projects: []
};

function generateObjectId() {
    return crypto.randomBytes(12).toString("hex");
}

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

class FileStore {
    constructor(filePath) {
        this.filePath = path.resolve(filePath);
        this.queue = Promise.resolve();
        this.initialized = false;
        this.state = clone(INITIAL_DATA);
    }

    async init() {
        if (this.initialized) return;

        await fs.mkdir(path.dirname(this.filePath), { recursive: true });

        try {
            const raw = await fs.readFile(this.filePath, "utf8");
            const parsed = JSON.parse(raw);
            this.state = {
                skills: Array.isArray(parsed.skills) ? parsed.skills : [],
                projects: Array.isArray(parsed.projects) ? parsed.projects : []
            };
        } catch (error) {
            if (error.code === "ENOENT") {
                this.state = clone(INITIAL_DATA);
                await this._writeAtomic();
            } else {
                throw new Error(`Failed to initialize local data store at ${this.filePath}: ${error.message}`);
            }
        }

        this.initialized = true;
    }

    async _writeAtomic() {
        const tempPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
        const payload = JSON.stringify(this.state, null, 2);
        await fs.writeFile(tempPath, payload, "utf8");
        try {
            await fs.rename(tempPath, this.filePath);
        } catch (error) {
            await fs.writeFile(this.filePath, payload, "utf8");
            await fs.unlink(tempPath).catch(() => {});
        }
    }

    _enqueue(operation) {
        const next = this.queue.then(async () => {
            await this.init();
            return operation();
        });
        this.queue = next.catch(() => {});
        return next;
    }

    async findAll(collection, predicate = null) {
        return this._enqueue(async () => {
            const items = this.state[collection] || [];
            const filtered = predicate ? items.filter(predicate) : items;
            return clone(filtered).sort((a, b) => {
                const aTime = new Date(a.createdAt || 0).getTime();
                const bTime = new Date(b.createdAt || 0).getTime();
                return bTime - aTime;
            });
        });
    }

    async findById(collection, id) {
        return this._enqueue(async () => {
            const items = this.state[collection] || [];
            const found = items.find((item) => item._id === id);
            return found ? clone(found) : null;
        });
    }

    async create(collection, data) {
        return this._enqueue(async () => {
            const now = new Date().toISOString();
            const record = {
                _id: generateObjectId(),
                ...clone(data),
                createdAt: now,
                updatedAt: now
            };
            this.state[collection].push(record);
            await this._writeAtomic();
            return clone(record);
        });
    }

    async updateById(collection, id, updates) {
        return this._enqueue(async () => {
            const items = this.state[collection] || [];
            const index = items.findIndex((item) => item._id === id);
            if (index === -1) return null;

            const updated = {
                ...items[index],
                ...clone(updates),
                _id: items[index]._id,
                createdAt: items[index].createdAt,
                updatedAt: new Date().toISOString()
            };
            items[index] = updated;
            await this._writeAtomic();
            return clone(updated);
        });
    }

    async deleteById(collection, id) {
        return this._enqueue(async () => {
            const items = this.state[collection] || [];
            const index = items.findIndex((item) => item._id === id);
            if (index === -1) return null;

            const [removed] = items.splice(index, 1);
            await this._writeAtomic();
            return clone(removed);
        });
    }
}

module.exports = {
    FileStore
};
