import express from "express";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { classSchemas } from "../utils/validationSchemas.js";

import {
    getClasses,
    getClass,
    getProgrammeClasses,
    addClass,
    editClass,
    removeClass
} from "../controllers/classController.js";

const router = express.Router();


// ==========================================
// GET ALL CLASSES
// ==========================================

router.get(
    "/",
    authenticateToken,
    getClasses
);


// ==========================================
// GET CLASSES BY PROGRAMME
// ==========================================

router.get(
    "/programme/:programmeId",
    authenticateToken,
    validate(classSchemas.getByProgramme),
    getProgrammeClasses
);


// ==========================================
// GET CLASS BY ID
// ==========================================

router.get(
    "/:id",
    authenticateToken,
    validate(classSchemas.getById),
    getClass
);


// ==========================================
// CREATE CLASS
// ==========================================

router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(classSchemas.create),
    addClass
);


// ==========================================
// UPDATE CLASS
// ==========================================

router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(classSchemas.update),
    editClass
);


// ==========================================
// DELETE CLASS
// ==========================================

router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(classSchemas.getById),
    removeClass
);

export default router;