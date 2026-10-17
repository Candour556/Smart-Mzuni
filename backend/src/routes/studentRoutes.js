import express from "express";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { studentSchemas } from "../utils/validationSchemas.js";
import {
    getStudents,
    getStudent,
    getStudentUser,
    getStudentRegistration,
    addStudent,
    editStudent,
    removeStudent,
    getMyStudentProfile,
    createMyStudentProfile,
    updateMyStudentProfile,
    getMyClass,
    getMyProgramme
} from "../controllers/studentController.js";

const router = express.Router();


// ==========================================
// CURRENT LOGGED-IN STUDENT
// ==========================================

router.get(
    "/me/profile",
    authenticateToken,
    getMyStudentProfile
);


// ==========================================
// COMPLETE ACADEMIC PROFILE
// ==========================================

router.post(
    "/me/profile",
    authenticateToken,
    validate(studentSchemas.createMyProfile),
    createMyStudentProfile
);


// ==========================================
// UPDATE MY ACADEMIC PROFILE
// ==========================================

router.put(
    "/me/profile",
    authenticateToken,
    validate(studentSchemas.createMyProfile),
    updateMyStudentProfile
);


// ==========================================
// MY CLASS
// ==========================================

router.get(
    "/me/class",
    authenticateToken,
    getMyClass
);


// ==========================================
// MY PROGRAMME
// ==========================================

router.get(
    "/me/programme",
    authenticateToken,
    getMyProgramme
);

// ==========================================
// GET ALL STUDENTS
// ==========================================

router.get(
    "/",
    authenticateToken,
    getStudents
);


// ==========================================
// GET STUDENT BY USER ID
// ==========================================

router.get(
    "/user/:userId",
    authenticateToken,
    validate(studentSchemas.getByUserId),
    getStudentUser
);


// ==========================================
// GET STUDENT BY REGISTRATION NUMBER
// ==========================================

router.get(
    "/registration/:registrationNumber",
    authenticateToken,
    validate(studentSchemas.getByRegistration),
    getStudentRegistration
);


// ==========================================
// GET STUDENT BY ID
// ==========================================

router.get(
    "/:id",
    authenticateToken,
    validate(studentSchemas.getById),
    getStudent
);


// ==========================================
// CREATE STUDENT
// ==========================================

router.post(
    "/",
    authenticateToken,
    validate(studentSchemas.create),
    addStudent
);


// ==========================================
// UPDATE STUDENT
// ==========================================

router.put(
    "/:id",
    authenticateToken,
    validate(studentSchemas.update),
    editStudent
);


// ==========================================
// DELETE STUDENT
// ==========================================

router.delete(
    "/:id",
    authenticateToken,
    validate(studentSchemas.getById),
    removeStudent
);


export default router;