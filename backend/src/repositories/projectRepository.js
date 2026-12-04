const Project = require("../../models/project");

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createProjectRepository({ getMode, fileStore }) {
    return {
        async findAll({ status, search } = {}) {
            if (getMode() === "mongo") {
                const query = {};
                if (status) query.status = status;
                if (search) {
                    const regex = { $regex: escapeRegex(search), $options: "i" };
                    query.$or = [{ name: regex }, { description: regex }, { technology: regex }];
                }
                return Project.find(query).sort({ createdAt: -1 }).lean();
            }

            const normalizedSearch = search ? search.toLowerCase() : null;
            return fileStore.findAll("projects", (project) => {
                if (status && project.status !== status) return false;
                if (normalizedSearch) {
                    const haystack = `${project.name} ${project.description} ${project.technology}`.toLowerCase();
                    if (!haystack.includes(normalizedSearch)) return false;
                }
                return true;
            });
        },

        async findById(id) {
            if (getMode() === "mongo") {
                return Project.findById(id).lean();
            }
            return fileStore.findById("projects", id);
        },

        async create(payload) {
            if (getMode() === "mongo") {
                const project = new Project(payload);
                const saved = await project.save();
                return saved.toObject();
            }
            return fileStore.create("projects", payload);
        },

        async updateById(id, updates) {
            if (getMode() === "mongo") {
                return Project.findByIdAndUpdate(id, updates, {
                    new: true,
                    runValidators: true
                }).lean();
            }
            return fileStore.updateById("projects", id, updates);
        },

        async deleteById(id) {
            if (getMode() === "mongo") {
                return Project.findByIdAndDelete(id).lean();
            }
            return fileStore.deleteById("projects", id);
        }
    };
}

module.exports = {
    createProjectRepository
};
