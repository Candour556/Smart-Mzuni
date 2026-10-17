/**
 * HTTP REQUEST LOGGING MIDDLEWARE
 * 
 * Logs all HTTP requests with details:
 * - Method, URL, status code
 * - Response time
 * - User ID (if authenticated)
 * - Request/response sizes
 */

import { logHttpRequest } from "../utils/logger.js";

/**
 * Middleware to log HTTP requests
 */
export function logRequestMiddleware(req, res, next) {
    const startTime = Date.now();

    // Override res.json to capture response data
    const originalJson = res.json;
    let responseData = null;

    res.json = function (data) {
        responseData = data;
        return originalJson.call(this, data);
    };

    // Override res.send to capture status
    const originalSend = res.send;
    res.send = function (data) {
        const statusCode = res.statusCode;
        const duration = Date.now() - startTime;

        // Log the request
        logHttpRequest(req, res, statusCode, duration);

        return originalSend.call(this, data);
    };

    // If neither json nor send is called (shouldn't happen normally)
    res.on("finish", () => {
        if (!res.headersSent) return; // Already logged
        
        const statusCode = res.statusCode;
        const duration = Date.now() - startTime;
        logHttpRequest(req, res, statusCode, duration);
    });

    next();
}
