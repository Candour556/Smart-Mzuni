import express from "express";
import path from "path";
import cors from "cors";
import { sendErrorResponse } from "./utils/errorHandler.js";
import { logRequestMiddleware } from "./middleware/loggingMiddleware.js";
import { logInfo, logError } from "./utils/logger.js";
import authRoutes from "./routes/authRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import programmeRoutes from "./routes/programmeRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import noticeRoutes from "./routes/noticeRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import leadershipRoutes from "./routes/leadershipRoutes.js";
import announcementRequestRoutes from "./routes/announcementRequestRoutes.js";
import mzuniStudentRegistryRoutes from "./routes/mzuniStudentRegistryRoutes.js";


// ==========================================
// EXPRESS APP
// ==========================================

const app = express();

// ==========================================
// SERVE ANNOUNCEMENT ATTACHMENTS
// ==========================================

app.use(
    "/uploads/announcement-attachments",
    express.static(
        path.resolve("uploads", "announcement-attachments")
    )
);

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

// HTTP Request Logging
app.use(logRequestMiddleware);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(
    "/mzuni-student-registry",
    mzuniStudentRegistryRoutes
);


// ==========================================
// BASIC TEST ROUTE
// ==========================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Smart Mzuni API is running."
    });
});


// ==========================================
// API ROUTES
// ==========================================

// AUTHENTICATION
app.use(
    "/auth",
    authRoutes
);

// ROLES
app.use(
    "/roles",
    roleRoutes
);


// FACULTIES
app.use(
    "/faculties",
    facultyRoutes
);


// PROGRAMMES
app.use(
    "/programmes",
    programmeRoutes
);


// USERS
app.use(
    "/users",
    userRoutes
);


// STUDENTS
app.use(
    "/students",
    studentRoutes
);


// CLASSES
app.use(
    "/classes",
    classRoutes
);


// LEADERSHIP
app.use(
    "/leadership",
    leadershipRoutes
);


// NOTICES
app.use(
    "/notices",
    noticeRoutes
);


// ANNOUNCEMENT REQUESTS
app.use(
    "/announcement-requests",
    announcementRequestRoutes
);


// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found.`,
        errorCode: "ROUTE_NOT_FOUND"
    });
});


// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
    logError(
        `Unhandled error: ${err.message}`,
        {
            method: req.method,
            url: req.originalUrl,
            userId: req.user?.user_id || null
        },
        err.stack
    );
    
    sendErrorResponse(res, err, 500);
});


export default app; 