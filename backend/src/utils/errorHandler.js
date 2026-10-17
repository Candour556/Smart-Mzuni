/**
 * SMART MZUNI API ERROR HANDLER
 * 
 * Standardized error responses for consistent API behavior
 * All errors should return this format:
 * {
 *   success: false,
 *   message: "User-friendly message",
 *   errorCode: "ERROR_CODE",
 *   details: {...}  // Optional, only in development
 * }
 */

export class APIError extends Error {
    constructor(message, errorCode, statusCode = 500, details = null) {
        super(message);
        this.name = "APIError";
        this.errorCode = errorCode;
        this.statusCode = statusCode;
        this.details = details;
    }
}

// ==========================================
// ERROR CODES
// ==========================================

export const ERROR_CODES = {
    // Authentication errors (400-401)
    MISSING_CREDENTIALS: "AUTH_001",
    INVALID_CREDENTIALS: "AUTH_002",
    INVALID_TOKEN: "AUTH_003",
    TOKEN_EXPIRED: "AUTH_004",
    ACCOUNT_INACTIVE: "AUTH_005",

    // Authorization errors (403)
    PERMISSION_DENIED: "AUTHZ_001",
    ROLE_REQUIRED: "AUTHZ_002",
    INSUFFICIENT_PERMISSIONS: "AUTHZ_003",

    // Validation errors (400)
    VALIDATION_FAILED: "VAL_001",
    INVALID_INPUT: "VAL_002",
    MISSING_REQUIRED_FIELD: "VAL_003",
    INVALID_ENUM_VALUE: "VAL_004",

    // Resource errors (404)
    NOT_FOUND: "RES_001",
    RESOURCE_DELETED: "RES_002",

    // Conflict errors (409)
    DUPLICATE_ENTRY: "CONFLICT_001",
    RESOURCE_ALREADY_EXISTS: "CONFLICT_002",

    // Server errors (500)
    INTERNAL_ERROR: "SERVER_001",
    DATABASE_ERROR: "SERVER_002",
    UNKNOWN_ERROR: "SERVER_999",
};

// ==========================================
// ERROR RESPONSE HELPER
// ==========================================

export function sendErrorResponse(res, error, statusCode = 500) {
    // If it's an APIError, use its details
    if (error instanceof APIError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
            errorCode: error.errorCode,
            ...(process.env.NODE_ENV === "development" && error.details && { details: error.details })
        });
    }

    // For generic errors, don't expose raw error messages
    console.error("Unhandled error:", error);

    return res.status(statusCode).json({
        success: false,
        message: "An unexpected error occurred. Please try again later.",
        errorCode: ERROR_CODES.UNKNOWN_ERROR,
        ...(process.env.NODE_ENV === "development" && { details: error.message })
    });
}

// ==========================================
// COMMON ERROR CREATORS
// ==========================================

export function createAuthError(message = "Authentication failed") {
    return new APIError(
        message,
        ERROR_CODES.INVALID_CREDENTIALS,
        401
    );
}

export function createAuthorizationError(message = "You do not have permission to access this resource") {
    return new APIError(
        message,
        ERROR_CODES.PERMISSION_DENIED,
        403
    );
}

export function createValidationError(message, field = null) {
    return new APIError(
        message,
        ERROR_CODES.VALIDATION_FAILED,
        400,
        field ? { field } : null
    );
}

export function createNotFoundError(resource = "Resource") {
    return new APIError(
        `${resource} not found`,
        ERROR_CODES.NOT_FOUND,
        404
    );
}

export function createConflictError(message) {
    return new APIError(
        message,
        ERROR_CODES.DUPLICATE_ENTRY,
        409
    );
}

export function createDatabaseError(message = "Database operation failed") {
    return new APIError(
        message,
        ERROR_CODES.DATABASE_ERROR,
        500
    );
}
