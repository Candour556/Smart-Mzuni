import express from "express";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { facultySchemas } from "../utils/validationSchemas.js";

import {
    getFaculties,
    getFaculty,
    addFaculty,
    editFaculty,
    removeFaculty
} from "../controllers/facultyController.js";

const router = express.Router();


// GET ALL FACULTIES
router.get(
    "/",
    authenticateToken,
    getFaculties
);


// GET FACULTY BY ID
router.get(
    "/:id",
    authenticateToken,
    validate(facultySchemas.getById),
    getFaculty
);


// CREATE FACULTY
router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(facultySchemas.create),
    addFaculty
);


// UPDATE FACULTY
router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(facultySchemas.update),
    editFaculty
);


// DELETE FACULTY
router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(facultySchemas.delete),
    removeFaculty
);


export default router;