const { PROJECT_STATUSES } = require("../../models/project");
const {
    assertPlainObject,
    parseTrimmedString,
    parseEnum,
    throwIfErrors
} = require("./common");

function validateCreateProject(body) {
    assertPlainObject(body);
    const errors = [];

    const name = body.name === undefined
        ? (errors.push({ field: "name", message: "name is required" }), undefined)
        : parseTrimmedString(body.name, "name", 120, errors);

    const description = body.description === undefined
        ? (errors.push({ field: "description", message: "description is required" }), undefined)
        : parseTrimmedString(body.description, "description", 2000, errors);

    const technology = body.technology === undefined
        ? (errors.push({ field: "technology", message: "technology is required" }), undefined)
        : parseTrimmedString(body.technology, "technology", 300, errors);

    const status = body.status === undefined
        ? (errors.push({ field: "status", message: "status is required" }), undefined)
        : parseEnum(body.status, "status", PROJECT_STATUSES, errors);

    throwIfErrors(errors, "Invalid project payload");

    return { name, description, technology, status };
}

function validateUpdateProject(body) {
    assertPlainObject(body);
    const errors = [];
    const updates = {};

    if (Object.prototype.hasOwnProperty.call(body, "name")) {
        const name = parseTrimmedString(body.name, "name", 120, errors);
        if (name !== undefined) updates.name = name;
    }

    if (Object.prototype.hasOwnProperty.call(body, "description")) {
        const description = parseTrimmedString(body.description, "description", 2000, errors);
        if (description !== undefined) updates.description = description;
    }

    if (Object.prototype.hasOwnProperty.call(body, "technology")) {
        const technology = parseTrimmedString(body.technology, "technology", 300, errors);
        if (technology !== undefined) updates.technology = technology;
    }

    if (Object.prototype.hasOwnProperty.call(body, "status")) {
        const status = parseEnum(body.status, "status", PROJECT_STATUSES, errors);
        if (status !== undefined) updates.status = status;
    }

    if (Object.keys(updates).length === 0 && errors.length === 0) {
        errors.push({
            field: "body",
            message: "At least one valid field (name, description, technology, status) must be provided"
        });
    }

    throwIfErrors(errors, "Invalid project update payload");

    return updates;
}

function validateProjectQuery(query = {}) {
    const errors = [];
    const filter = {};

    if (typeof query.status === "string" && query.status.trim() !== "") {
        const status = parseEnum(query.status, "status", PROJECT_STATUSES, errors);
        if (status !== undefined) filter.status = status;
    }

    if (typeof query.search === "string" && query.search.trim() !== "") {
        filter.search = query.search.trim().slice(0, 100);
    }

    throwIfErrors(errors, "Invalid project query parameters");
    return filter;
}

module.exports = {
    validateCreateProject,
    validateUpdateProject,
    validateProjectQuery
};
