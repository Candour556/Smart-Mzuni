import express from "express";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { programmeSchemas } from "../utils/validationSchemas.js";

import {
    getProgrammes,
    getProgramme,
    addProgramme,
    editProgramme,
    removeProgramme
} from "../controllers/programmeController.js";

const router = express.Router();


// GET ALL PROGRAMMES
router.get(
    "/",
    authenticateToken,
    getProgrammes
);


// GET PROGRAMME BY ID
router.get(
    "/:id",
    authenticateToken,
    validate(programmeSchemas.getById),
    getProgramme
);


// CREATE PROGRAMME
router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(programmeSchemas.create),
    addProgramme
);


// UPDATE PROGRAMME
router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(programmeSchemas.update),
    editProgramme
);


// DELETE PROGRAMME
router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(programmeSchemas.delete),
    removeProgramme
);


export default router;