import express from "express";

import {
    authenticateToken,
    authorizeRoles
} from "../middleware/authMiddleware.js";

import { validate } from "../middleware/validationMiddleware.js";

import {
    mzuniStudentRegistrySchemas
} from "../utils/validationSchemas.js";

import {
    addRegistryStudent,
    checkRegistryStudent,
    getRegistryStudents,
    deactivateRegistryStudent,
    activateRegistryStudent
} from "../controllers/mzuniStudentRegistryController.js";


const router = express.Router();


// ==========================================
// GET ALL REGISTRY STUDENTS
// ==========================================

router.get(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    getRegistryStudents
);


// ==========================================
// ADD REGISTRATION NUMBER
// ==========================================

router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(mzuniStudentRegistrySchemas.create),
    addRegistryStudent
);


// ==========================================
// CHECK REGISTRATION NUMBER
// ==========================================

router.get(
    "/:registrationNumber",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(
        mzuniStudentRegistrySchemas.getByRegistration
    ),
    checkRegistryStudent
);


// ==========================================
// DEACTIVATE REGISTRATION NUMBER
// ==========================================

router.patch(
    "/:registrationNumber/deactivate",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(
        mzuniStudentRegistrySchemas.getByRegistration
    ),
    deactivateRegistryStudent
);


// ==========================================
// ACTIVATE REGISTRATION NUMBER
// ==========================================

router.patch(
    "/:registrationNumber/activate",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(
        mzuniStudentRegistrySchemas.getByRegistration
    ),
    activateRegistryStudent
);


export default router;