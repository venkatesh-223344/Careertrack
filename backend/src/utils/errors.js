class AppError extends Error {
    constructor(message, statusCode = 500, code = "INTERNAL_ERROR", details = null) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

class BadRequestError extends AppError {
    constructor(message = "Bad request", details = null) {
        super(message, 400, "BAD_REQUEST", details);
    }
}

class ValidationError extends AppError {
    constructor(message = "Validation failed", details = null) {
        super(message, 400, "VALIDATION_ERROR", details);
    }
}

class NotFoundError extends AppError {
    constructor(message = "Resource not found") {
        super(message, 404, "NOT_FOUND");
    }
}

module.exports = {
    AppError,
    BadRequestError,
    ValidationError,
    NotFoundError
};
