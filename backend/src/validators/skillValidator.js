const { SKILL_LEVELS } = require("../../models/skill");
const {
    assertPlainObject,
    parseTrimmedString,
    parseEnum,
    parsePercentage,
    throwIfErrors
} = require("./common");

function validateCreateSkill(body) {
    assertPlainObject(body);
    const errors = [];

    const name = body.name === undefined
        ? (errors.push({ field: "name", message: "name is required" }), undefined)
        : parseTrimmedString(body.name, "name", 100, errors);

    const level = body.level === undefined
        ? (errors.push({ field: "level", message: "level is required" }), undefined)
        : parseEnum(body.level, "level", SKILL_LEVELS, errors);

    const progress = body.progress === undefined || body.progress === null
        ? (errors.push({ field: "progress", message: "progress is required" }), undefined)
        : parsePercentage(body.progress, "progress", errors);

    throwIfErrors(errors, "Invalid skill payload");

    return { name, level, progress };
}

function validateUpdateSkill(body) {
    assertPlainObject(body);
    const errors = [];
    const updates = {};

    if (Object.prototype.hasOwnProperty.call(body, "name")) {
        const name = parseTrimmedString(body.name, "name", 100, errors);
        if (name !== undefined) updates.name = name;
    }

    if (Object.prototype.hasOwnProperty.call(body, "level")) {
        const level = parseEnum(body.level, "level", SKILL_LEVELS, errors);
        if (level !== undefined) updates.level = level;
    }

    if (Object.prototype.hasOwnProperty.call(body, "progress")) {
        const progress = parsePercentage(body.progress, "progress", errors);
        if (progress !== undefined) updates.progress = progress;
    }

    if (Object.keys(updates).length === 0 && errors.length === 0) {
        errors.push({
            field: "body",
            message: "At least one valid field (name, level, progress) must be provided"
        });
    }

    throwIfErrors(errors, "Invalid skill update payload");

    return updates;
}

function validateSkillQuery(query = {}) {
    const errors = [];
    const filter = {};

    if (typeof query.level === "string" && query.level.trim() !== "") {
        const level = parseEnum(query.level, "level", SKILL_LEVELS, errors);
        if (level !== undefined) filter.level = level;
    }

    if (typeof query.search === "string" && query.search.trim() !== "") {
        filter.search = query.search.trim().slice(0, 100);
    }

    throwIfErrors(errors, "Invalid skill query parameters");
    return filter;
}

module.exports = {
    validateCreateSkill,
    validateUpdateSkill,
    validateSkillQuery
};
