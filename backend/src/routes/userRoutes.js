import express from "express";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";
import { userSchemas } from "../utils/validationSchemas.js";

import {
    getUsers,
    getUser,
    addUser,
    editUser,
    removeUser
} from "../controllers/userController.js";

const router = express.Router();


// GET ALL USERS
router.get(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    getUsers
);


// GET USER BY ID
router.get(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(userSchemas.getById),
    getUser
);


// CREATE USER
router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(userSchemas.create),
    addUser
);


// UPDATE USER
router.put(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(userSchemas.update),
    editUser
);


// DELETE USER
router.delete(
    "/:id",
    authenticateToken,
    authorizeRoles("Administrator"),
    validate(userSchemas.delete),
    removeUser
);


export default router;