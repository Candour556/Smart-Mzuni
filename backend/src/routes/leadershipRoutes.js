import express from "express";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { leadershipSchemas } from "../utils/validationSchemas.js";

import {
    getLeadershipPositions,
    getStudentLeaders,
    getStudentLeader,
    addStudentLeader,
    removeStudentLeader
} from "../controllers/leadershipController.js";

const router = express.Router();


// ==========================================
// GET LEADERSHIP POSITIONS
// ==========================================

router.get(
    "/positions",
    authenticateToken,
    getLeadershipPositions
);


// ==========================================
// GET ALL STUDENT LEADERS
// ==========================================

router.get(
    "/",
    authenticateToken,
    getStudentLeaders
);


// ==========================================
// GET LEADER BY ID
// ==========================================

router.get(
    "/:id",
    authenticateToken,
    validate(leadershipSchemas.getById),
    getStudentLeader
);


// ==========================================
// ASSIGN LEADERSHIP
// ==========================================

router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(leadershipSchemas.create),
    addStudentLeader
);


// ==========================================
// REMOVE LEADERSHIP
// ==========================================

router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(leadershipSchemas.getById),
    removeStudentLeader
);


export default router;

