import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
    getAnnouncementRequests,
    getAnnouncementRequest,
    getMyAnnouncementRequests,
    addAnnouncementRequest,
    approveAnnouncementRequest,
    rejectAnnouncementRequest
} from "../controllers/announcementRequestController.js";

const router = express.Router();

// ==========================================
// GET ALL ANNOUNCEMENT REQUESTS
// Administrator + SRC Member
// ==========================================

router.get(
    "/",
    authenticateToken,
    authorizeRoles("Administrator", "SRC Member"),
    getAnnouncementRequests
);

// ==========================================
// GET MY ANNOUNCEMENT REQUESTS
// ==========================================

router.get(
    "/my",
    authenticateToken,
    getMyAnnouncementRequests
);

// ==========================================
// GET SINGLE ANNOUNCEMENT REQUEST
// Administrator + SRC Member
// ==========================================

router.get(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator", "SRC Member"),
    getAnnouncementRequest
);

// ==========================================
// CREATE ANNOUNCEMENT REQUEST
// Supports up to 5 optional attachments
// ==========================================

router.post(
    "/",
    authenticateToken,
    upload.array("attachments", 5),
    addAnnouncementRequest
);

// ==========================================
// APPROVE ANNOUNCEMENT REQUEST
// Administrator + SRC Member
// ==========================================

router.post(
    "/:id/approve",
    authenticateToken,
    authorizeRoles("Administrator", "SRC Member"),
    approveAnnouncementRequest
);

// ==========================================
// REJECT ANNOUNCEMENT REQUEST
// Administrator + SRC Member
// ==========================================

router.post(
    "/:id/reject",
    authenticateToken,
    authorizeRoles("Administrator", "SRC Member"),
    rejectAnnouncementRequest
);

export default router;