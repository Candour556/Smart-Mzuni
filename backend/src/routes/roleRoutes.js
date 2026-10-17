import express from "express";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { roleSchemas } from "../utils/validationSchemas.js";

import {
    getRoles,
    getRole,
    addRole,
    editRole,
    removeRole
} from "../controllers/roleController.js";

const router = express.Router();


// GET ALL ROLES
// Any authenticated user can view roles
router.get(
    "/",
    authenticateToken,
    getRoles
);


// GET ROLE BY ID
// Any authenticated user can view a role
router.get(
    "/:id",
    authenticateToken,
    validate(roleSchemas.getById),
    getRole
);


// CREATE ROLE
// Only administrators can create roles
router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(roleSchemas.create),
    addRole
);


// UPDATE ROLE
// Only administrators can update roles
router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(roleSchemas.update),
    editRole
);


// DELETE ROLE
// Only administrators can delete roles
router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(roleSchemas.delete),
    removeRole
);


export default router;