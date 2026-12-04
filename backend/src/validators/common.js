const { BadRequestError, ValidationError } = require("../utils/errors");

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

function assertValidId(id, resourceName = "Resource") {
    if (typeof id !== "string" || !OBJECT_ID_REGEX.test(id)) {
        throw new BadRequestError(`Invalid ${resourceName} ID format`);
    }
    return id;
}

function assertPlainObject(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new BadRequestError("Request body must be a JSON object");
    }
}

function parseTrimmedString(value, field, maxLength, errors) {
    if (typeof value !== "string") {
        errors.push({ field, message: `${field} must be a string` });
        return undefined;
    }
    const trimmed = value.trim();
    if (!trimmed) {
        errors.push({ field, message: `${field} cannot be empty` });
        return undefined;
    }
    if (trimmed.length > maxLength) {
        errors.push({
            field,
            message: `${field} must be at most ${maxLength} characters`
        });
        return undefined;
    }
    return trimmed;
}

function parseEnum(value, field, allowedValues, errors) {
    if (typeof value !== "string") {
        errors.push({ field, message: `${field} must be a string` });
        return undefined;
    }
    const trimmed = value.trim();
    if (!allowedValues.includes(trimmed)) {
        errors.push({
            field,
            message: `${field} must be one of: ${allowedValues.join(", ")}`
        });
        return undefined;
    }
    return trimmed;
}

function parsePercentage(value, field, errors) {
    if (typeof value === "string" && value.trim() === "") {
        errors.push({ field, message: `${field} is required` });
        return undefined;
    }
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(num) || num < 0 || num > 100) {
        errors.push({
            field,
            message: `${field} must be a number between 0 and 100`
        });
        return undefined;
    }
    return Math.round(num * 100) / 100;
}

function throwIfErrors(errors, message = "Validation failed") {
    if (errors.length > 0) {
        throw new ValidationError(message, errors);
    }
}

module.exports = {
    assertValidId,
    assertPlainObject,
    parseTrimmedString,
    parseEnum,
    parsePercentage,
    throwIfErrors
};
