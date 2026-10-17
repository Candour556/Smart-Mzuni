/**
 * SMART MZUNI LOGGER
 * 
 * Structured logging using Winston
 * Logs to console (development) and files (all environments)
 */

import winston from "winston";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, "../../logs");
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// ==========================================
// LOG LEVELS
// ==========================================
// error (0), warn (1), info (2), http (3), debug (4)

// ==========================================
// LOG FORMAT
// ==========================================

const logFormat = winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
    winston.format.errors({ stack: true }),
    winston.format.printf(
        (info) =>
            `${info.timestamp} ${info.level.toUpperCase().padEnd(7)}: ${info.message}` +
            (info.stack ? `\n${info.stack}` : "") +
            (info.details ? `\n${JSON.stringify(info.details, null, 2)}` : "")
    )
);

// ==========================================
// WINSTON LOGGER CONFIGURATION
// ==========================================

const logger = winston.createLogger({
    format: logFormat,
    transports: [
        // Error logs - only errors
        new winston.transports.File({
            filename: path.join(logsDir, "error.log"),
            level: "error",
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),

        // Combined logs - all levels
        new winston.transports.File({
            filename: path.join(logsDir, "combined.log"),
            maxsize: 5242880, // 5MB
            maxFiles: 5
        })
    ]
});

// ==========================================
// ADD CONSOLE LOGGING IN DEVELOPMENT
// ==========================================

if (process.env.NODE_ENV !== "production") {
    logger.add(
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize({ all: true }),
                winston.format.printf(
                    (info) =>
                        `${info.timestamp} ${info.level}: ${info.message}` +
                        (info.stack ? `\n${info.stack}` : "")
                )
            )
        })
    );
}

// ==========================================
// LOG HELPER FUNCTIONS
// ==========================================

/**
 * Log an error with optional details
 */
export function logError(message, details = null, stack = null) {
    logger.error(message, {
        details: details || undefined,
        stack: stack || undefined
    });
}

/**
 * Log a warning
 */
export function logWarn(message, details = null) {
    logger.warn(message, {
        details: details || undefined
    });
}

/**
 * Log info message
 */
export function logInfo(message, details = null) {
    logger.info(message, {
        details: details || undefined
    });
}

/**
 * Log debug message
 */
export function logDebug(message, details = null) {
    logger.debug(message, {
        details: details || undefined
    });
}

/**
 * Log HTTP request details
 */
export function logHttpRequest(req, res, statusCode, duration) {
    const logDetails = {
        method: req.method,
        url: req.originalUrl,
        statusCode: statusCode,
        duration: `${duration}ms`,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.get("user-agent"),
        userId: req.user?.user_id || null
    };

    const level = statusCode >= 400 ? "warn" : "info";
    const message = `${req.method} ${req.originalUrl} - ${statusCode}`;

    if (level === "warn") {
        logger.warn(message, { details: logDetails });
    } else {
        logger.info(message, { details: logDetails });
    }
}

/**
 * Log database operation
 */
export function logDatabaseOperation(operation, table, duration, success = true, error = null) {
    const message = `${operation} on ${table}${success ? " - SUCCESS" : " - FAILED"}`;
    const logDetails = {
        operation,
        table,
        duration: `${duration}ms`,
        error: error?.message || null
    };

    if (!success) {
        logger.error(message, { details: logDetails });
    } else {
        logger.debug(message, { details: logDetails });
    }
}

/**
 * Log authentication event
 */
export function logAuthEvent(event, userId, registrationNumber, success, reason = null) {
    const message = `${event} - ${success ? "SUCCESS" : "FAILED"}`;
    const logDetails = {
        event,
        userId,
        registrationNumber,
        success,
        reason: reason || null
    };

    logger.info(message, { details: logDetails });
}

export default logger;
