import bcrypt from "bcrypt";

import {
    getAllUsers,
    getUserById,
    getUserByRegistrationNumber,
    createUser,
    updateUser,
    deleteUser
} from "../models/userModel.js";
import { logInfo, logError } from "../utils/logger.js";


// GET ALL USERS
export async function getUsers(req, res) {
    try {
        const users = await getAllUsers();

        res.json({
            success: true,
            data: users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// GET USER BY ID
export async function getUser(req, res) {
    try {
        const { id } = req.params;

        const user = await getUserById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.json({
            success: true,
            data: user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// CREATE USER
export async function addUser(req, res) {
    try {
        const {
            registration_number,
            password,
            role_id
        } = req.body;

        // Validate required fields
        if (!registration_number || !password || !role_id) {
            return res.status(400).json({
                success: false,
                message: "Registration number, password and role ID are required."
            });
        }

        // Check if registration number already exists
        const existingUser =
            await getUserByRegistrationNumber(registration_number);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "A user with this registration number already exists."
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create user
        const result = await createUser(
            registration_number,
            passwordHash,
            role_id
        );
        logInfo("User created", { registration_number, role_id, user_id: result.lastID });

        res.status(201).json({
            success: true,
            message: "User created successfully.",
            user_id: result.lastID
        });

    } catch (error) {
        logError("Error creating user", { registration_number }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// UPDATE USER
export async function editUser(req, res) {
    try {
        const { id } = req.params;

        const {
            registration_number,
            role_id,
            is_active
        } = req.body;

        if (!registration_number || !role_id || is_active === undefined) {
            return res.status(400).json({
                success: false,
                message: "Registration number, role ID and active status are required."
            });
        }

        const result = await updateUser(
            id,
            registration_number,
            role_id,
            is_active
        );

        if (result.changes === 0) {
            logInfo("User not found for update", { user_id: id });
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        logInfo("User updated", { user_id: id, registration_number, role_id, is_active });
        res.json({
            success: true,
            message: "User updated successfully."
        });

    } catch (error) {
        logError("Error updating user", { user_id: id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// DELETE USER
export async function removeUser(req, res) {
    try {
        const { id } = req.params;

        const result = await deleteUser(id);

        if (result.changes === 0) {
            logInfo("User not found for delete", { user_id: id });
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        logInfo("User deleted", { user_id: id });
        res.json({
            success: true,
            message: "User deleted successfully."
        });

    } catch (error) {
        logError("Error deleting user", { user_id: id }, error.message);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}