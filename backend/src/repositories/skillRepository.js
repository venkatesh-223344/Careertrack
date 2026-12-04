const Skill = require("../../models/skill");

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createSkillRepository({ getMode, fileStore }) {
    return {
        async findAll({ level, search } = {}) {
            if (getMode() === "mongo") {
                const query = {};
                if (level) query.level = level;
                if (search) {
                    query.name = { $regex: escapeRegex(search), $options: "i" };
                }
                return Skill.find(query).sort({ createdAt: -1 }).lean();
            }

            const normalizedSearch = search ? search.toLowerCase() : null;
            return fileStore.findAll("skills", (skill) => {
                if (level && skill.level !== level) return false;
                if (normalizedSearch && !skill.name.toLowerCase().includes(normalizedSearch)) {
                    return false;
                }
                return true;
            });
        },

        async findById(id) {
            if (getMode() === "mongo") {
                return Skill.findById(id).lean();
            }
            return fileStore.findById("skills", id);
        },

        async create(payload) {
            if (getMode() === "mongo") {
                const skill = new Skill(payload);
                const saved = await skill.save();
                return saved.toObject();
            }
            return fileStore.create("skills", payload);
        },

        async updateById(id, updates) {
            if (getMode() === "mongo") {
                return Skill.findByIdAndUpdate(id, updates, {
                    new: true,
                    runValidators: true
                }).lean();
            }
            return fileStore.updateById("skills", id, updates);
        },

        async deleteById(id) {
            if (getMode() === "mongo") {
                return Skill.findByIdAndDelete(id).lean();
            }
            return fileStore.deleteById("skills", id);
        }
    };
}

module.exports = {
    createSkillRepository
};
