/**
 * VALIDATION MIDDLEWARE
 * 
 * Express middleware for request validation using Zod schemas
 * Validates body, params, and query parameters
 */

/**
 * Create a validation middleware
 * @param {ZodSchema} schema - Zod validation schema
 * @returns {Function} Express middleware function
 */
export function validate(schema) {
    return (req, res, next) => {
        try {
            // Parse the request with the schema
            const validated = schema.parse({
                body: req.body,
                params: req.params,
                query: req.query
            });

            // Replace request data with validated data
            req.validated = validated;

            next();
        } catch (error) {
            // Extract first validation error
            if (error.errors && error.errors.length > 0) {
                const firstError = error.errors[0];
                const path = firstError.path.join(".");
                const message = firstError.message;

                return res.status(400).json({
                    success: false,
                    message: message,
                    errorCode: "VAL_001",
                    details: {
                        field: path,
                        received: typeof firstError.code === "string" 
                            ? firstError.code 
                            : "invalid_type"
                    }
                });
            }

            // Fallback error
            return res.status(400).json({
                success: false,
                message: "Request validation failed",
                errorCode: "VAL_001"
            });
        }
    };
}

/**
 * Parse validated data from request
 * Used in controllers to safely extract validated data
 * 
 * @param {Object} req - Express request object
 * @returns {Object} Validated data with destructuring helpers
 */
export function getValidated(req) {
    return req.validated || { body: {}, params: {}, query: {} };
}
